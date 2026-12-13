export const SESSION_COOKIE = "viraz_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  VENDOR: "VENDOR",
  DELIVERY_MAN: "DELIVERY_MAN",
  CUSTOMER: "CUSTOMER",
};

export const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

export const ROLE_LABELS = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  VENDOR: "Vendor",
  DELIVERY_MAN: "Delivery Man",
  CUSTOMER: "Customer",
};

// Where each role lands after login (their dashboard)
export const ROLE_HOME = {
  SUPER_ADMIN: "/admin",
  ADMIN: "/admin",
  VENDOR: "/vendor",
  DELIVERY_MAN: "/delivery",
  CUSTOMER: "/account",
};

// Which URL prefix belongs to which roles (used by proxy.js and layouts)
export const AREA_ROLES = {
  "/admin": [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  "/vendor": [ROLES.VENDOR],
  "/delivery": [ROLES.DELIVERY_MAN],
  "/account": [ROLES.CUSTOMER],
};

export function homeFor(role) {
  return ROLE_HOME[role] ?? "/";
}

// Only allow redirecting to an internal path that this role may open.
export function safeNextPath(next, role) {
  if (typeof next !== "string") return homeFor(role);
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return homeFor(role);
  }
  for (const [prefix, roles] of Object.entries(AREA_ROLES)) {
    if (next === prefix || next.startsWith(prefix + "/") || next.startsWith(prefix + "?")) {
      return roles.includes(role) ? next : homeFor(role);
    }
  }
  return next;
}
