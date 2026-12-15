import "server-only";
import { prisma } from "../prisma.js";
import {
  DUMMY_HASH,
  generateTempPassword,
  hashPassword,
  verifyPassword,
} from "./password.js";
import { parseLoginIdentifier } from "./identifier.js";
import { ADMIN_ROLES, ROLES } from "./constants.js";
import { createNotifications } from "../data/notifications.js";

const BAD_LOGIN = "Incorrect number, email, username or password.";

// ---------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------
export async function authenticate(identifier, password) {
  const { field, value } = parseLoginIdentifier(identifier);
  const user = await prisma.user.findUnique({ where: { [field]: value } });

  // always run bcrypt so timing does not reveal whether the account exists
  const passwordOk = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordOk) return { error: BAD_LOGIN };

  if (user.status === "BLOCKED") {
    return { error: "This account has been blocked. Please contact support." };
  }
  if (user.status === "INACTIVE") {
    return { error: "This account is inactive. Please contact support." };
  }
  return { user: { id: user.id, role: user.role, name: user.name } };
}

// ---------------------------------------------------------------------
// Customer signup (name, number, email, username, password, address)
// ---------------------------------------------------------------------
export async function findTakenFields({ phone, email, username }) {
  const rows = await prisma.user.findMany({
    where: { OR: [{ phone }, { email }, { username }] },
    select: { phone: true, email: true, username: true },
  });
  const errors = {};
  for (const r of rows) {
    if (r.phone === phone) errors.phone = "This number is already registered";
    if (r.email === email) errors.email = "This email is already registered";
    if (r.username === username) errors.username = "This username is already taken";
  }
  return errors;
}

export async function registerCustomer(data) {
  const errors = await findTakenFields(data);

  const area = await prisma.area.findFirst({
    where: {
      id: data.areaId,
      isActive: true,
      thana: { isActive: true, district: { isActive: true, division: { isActive: true } } },
    },
    select: { id: true, thana: { select: { districtId: true } } },
  });
  if (!area) errors.areaId = "Select a valid division, district, thana and area";

  if (Object.keys(errors).length) return { fieldErrors: errors };

  try {
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        username: data.username,
        passwordHash,
        role: ROLES.CUSTOMER,
        addresses: {
          create: {
            label: "Home",
            name: data.name,
            phone: data.phone,
            areaId: area.id,
            districtId: area.thana.districtId,
            addressLine: data.addressLine,
            isDefault: true,
          },
        },
      },
      select: { id: true, role: true, name: true },
    });
    return { user };
  } catch (e) {
    if (e?.code === "P2002") {
      // someone registered the same number/email/username a moment ago
      return { error: "This number, email or username is already registered." };
    }
    throw e;
  }
}

// ---------------------------------------------------------------------
// Forgot password: user asks, admin resets manually and tells the user
// ---------------------------------------------------------------------
export async function requestPasswordReset(identifier) {
  const { field, value } = parseLoginIdentifier(identifier);
  const user = await prisma.user.findUnique({
    where: { [field]: value },
    select: { id: true, name: true, role: true, status: true },
  });

  // Same answer for everybody, so nobody can find out which accounts exist.
  if (!user || user.status !== "ACTIVE") return { ok: true };

  const pending = await prisma.passwordResetRequest.findFirst({
    where: { userId: user.id, status: "PENDING" },
    select: { id: true },
  });
  if (pending) return { ok: true };

  const request = await prisma.passwordResetRequest.create({
    data: { userId: user.id },
    select: { id: true },
  });

  // Admin / Super Admin passwords can only be reset by a Super Admin.
  const targetIsAdmin = ADMIN_ROLES.includes(user.role);
  const recipients = await prisma.user.findMany({
    where: {
      status: "ACTIVE",
      role: targetIsAdmin ? ROLES.SUPER_ADMIN : { in: ADMIN_ROLES },
      NOT: { id: user.id },
    },
    select: { id: true },
  });

  await createNotifications(
    recipients.map((r) => r.id),
    {
      type: "PASSWORD_RESET",
      title: "Password reset requested",
      message: `${user.name} (${user.role.replace("_", " ").toLowerCase()}) asked for a password reset.`,
      link: `/admin/password-resets?request=${request.id}`,
    },
  );
  return { ok: true };
}

export async function listPendingResetRequests(actor) {
  const where = { status: "PENDING" };
  if (actor.role !== ROLES.SUPER_ADMIN) {
    // normal admins never see admin accounts' requests
    where.user = { role: { notIn: ADMIN_ROLES } };
  }
  const rows = await prisma.passwordResetRequest.findMany({
    where,
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      createdAt: true,
      user: {
        select: { id: true, name: true, phone: true, email: true, username: true, role: true },
      },
    },
  });
  return rows;
}

export async function resetUserPassword(actor, requestId, newPassword) {
  if (!ADMIN_ROLES.includes(actor.role)) return { error: "Not allowed" };

  const request = await prisma.passwordResetRequest.findUnique({
    where: { id: requestId },
    select: { id: true, status: true, user: { select: { id: true, name: true, role: true } } },
  });
  if (!request || request.status !== "PENDING") {
    return { error: "This request is already done or does not exist." };
  }
  if (ADMIN_ROLES.includes(request.user.role) && actor.role !== ROLES.SUPER_ADMIN) {
    return { error: "Only a Super Admin can reset an admin's password." };
  }

  const tempPassword = newPassword || generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);
  const link = `/admin/password-resets?request=${request.id}`;

  await prisma.$transaction([
    prisma.user.update({ where: { id: request.user.id }, data: { passwordHash } }),
    prisma.passwordResetRequest.update({
      where: { id: request.id },
      data: { status: "DONE", resolvedById: actor.id, resolvedAt: new Date() },
    }),
    prisma.notification.updateMany({
      where: { type: "PASSWORD_RESET", link, readAt: null },
      data: { readAt: new Date() },
    }),
  ]);

  return { ok: true, userName: request.user.name, tempPassword };
}

// ---------------------------------------------------------------------
// Admin accounts (only Super Admin can do this)
// ---------------------------------------------------------------------
export async function listAdmins() {
  return prisma.user.findMany({
    where: { role: { in: ADMIN_ROLES } },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      username: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function createAdmin(actor, data) {
  if (actor.role !== ROLES.SUPER_ADMIN) {
    return { error: "Only a Super Admin can add an admin." };
  }
  const errors = await findTakenFields(data);
  if (Object.keys(errors).length) return { fieldErrors: errors };

  try {
    const passwordHash = await hashPassword(data.password);
    const admin = await prisma.user.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        username: data.username,
        passwordHash,
        role: ROLES.ADMIN,
      },
      select: { id: true, name: true },
    });
    return { admin };
  } catch (e) {
    if (e?.code === "P2002") {
      return { error: "This number, email or username is already registered." };
    }
    throw e;
  }
}

// Only ADMIN accounts can be changed here. A Super Admin can never be touched.
export async function setAdminStatus(actor, adminId, status) {
  if (actor.role !== ROLES.SUPER_ADMIN) {
    return { error: "Only a Super Admin can change an admin." };
  }
  if (!["ACTIVE", "INACTIVE"].includes(status)) return { error: "Invalid status" };

  const res = await prisma.user.updateMany({
    where: { id: adminId, role: ROLES.ADMIN },
    data: { status },
  });
  if (res.count === 0) return { error: "Admin not found." };
  return { ok: true };
}

export async function countPendingResetRequests(actor) {
  const where = { status: "PENDING" };
  if (actor.role !== ROLES.SUPER_ADMIN) {
    where.user = { role: { notIn: ADMIN_ROLES } };
  }
  return prisma.passwordResetRequest.count({ where });
}
