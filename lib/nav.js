import { ROLES } from "@/lib/auth/constants";

// icon = key of the icon map in components/dashboard/nav-links.jsx
// { heading } = a small title in the desktop sidebar
export function navFor(user) {
  switch (user.role) {
    case ROLES.SUPER_ADMIN:
    case ROLES.ADMIN: {
      const items = [
        { href: "/admin", label: "Overview", icon: "home", exact: true },
        { heading: "Marketplace" },
        { href: "/admin/vendors", label: "Vendors", icon: "store" },
        { href: "/admin/products", label: "Products", icon: "package" },
        { href: "/admin/offers", label: "Offers", icon: "tag" },
        { href: "/admin/banners", label: "Banners", icon: "image" },
        { heading: "Catalog" },
        { href: "/admin/categories", label: "Categories", icon: "layers" },
        { href: "/admin/brands", label: "Brands", icon: "badge" },
        { href: "/admin/attributes", label: "Sizes and colours", icon: "palette" },
        { heading: "Settings" },
        { href: "/admin/settings", label: "Settings", icon: "settings" },
        { href: "/admin/locations", label: "Locations", icon: "map" },
        { href: "/admin/delivery-charges", label: "Delivery charges", icon: "truck" },
        { href: "/admin/payment-accounts", label: "Payment accounts", icon: "wallet" },
        { heading: "People" },
        { href: "/admin/password-resets", label: "Password resets", icon: "key" },
      ];
      if (user.role === ROLES.SUPER_ADMIN) {
        items.push({ href: "/admin/admins", label: "Admins", icon: "users" });
      }
      return items;
    }
    case ROLES.VENDOR: {
      const items = [{ href: "/vendor", label: "Dashboard", icon: "home", exact: true }];
      if (user.vendor?.status === "APPROVED") {
        items.push(
          { href: "/vendor/products", label: "Products", icon: "package" },
          { href: "/vendor/offers", label: "Offers", icon: "tag" },
          { href: "/vendor/shop", label: "Shop settings", icon: "store" },
        );
      }
      return items;
    }
    case ROLES.DELIVERY_MAN:
      return [{ href: "/delivery", label: "Dashboard", icon: "home", exact: true }];
    default:
      return [{ href: "/account", label: "My account", icon: "home", exact: true }];
  }
}
