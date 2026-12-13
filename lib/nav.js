import { ROLES } from "@/lib/auth/constants";

// icon = key of the icon map in components/dashboard/nav-links.jsx
export function navFor(role) {
  switch (role) {
    case ROLES.SUPER_ADMIN:
    case ROLES.ADMIN: {
      const items = [
        { href: "/admin", label: "Overview", icon: "home", exact: true },
        { href: "/admin/password-resets", label: "Password resets", icon: "key" },
      ];
      if (role === ROLES.SUPER_ADMIN) {
        items.push({ href: "/admin/admins", label: "Admins", icon: "users" });
      }
      return items;
    }
    case ROLES.VENDOR:
      return [{ href: "/vendor", label: "Dashboard", icon: "home", exact: true }];
    case ROLES.DELIVERY_MAN:
      return [{ href: "/delivery", label: "Dashboard", icon: "home", exact: true }];
    default:
      return [{ href: "/account", label: "My account", icon: "home", exact: true }];
  }
}
