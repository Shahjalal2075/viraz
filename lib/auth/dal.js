import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "../prisma.js";
import { SESSION_COOKIE, homeFor } from "./constants.js";
import { verifySessionToken } from "./token.js";

// The one place that decides "who is logged in".
// It re-reads the user from the database on every request, so a blocked or
// deactivated account loses access immediately, even with a valid cookie.
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      username: true,
      role: true,
      status: true,
      vendor: { select: { id: true, status: true, shopName: true } }, // null for everybody except vendors
    },
  });
  if (!user || user.status !== "ACTIVE") return null;
  return user;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// A vendor whose shop is approved. Everyone else goes back to /vendor (which shows their status).
export async function requireApprovedVendor() {
  const user = await requireRole("VENDOR");
  if (!user.vendor || user.vendor.status !== "APPROVED") redirect("/vendor");
  return user;
}

// Use in every protected page and every server action:  await requireRole("ADMIN", "SUPER_ADMIN")
export async function requireRole(...roles) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect(homeFor(user.role));
  return user;
}
