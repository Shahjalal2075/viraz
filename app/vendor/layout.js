import { ROLES } from "@/lib/auth/constants";
import { RoleLayout } from "@/components/dashboard/role-layout";

export const metadata = { title: { default: "Vendor", template: "%s | Vendor | Viraz" } };

export default function VendorLayout({ children }) {
  return <RoleLayout roles={[ROLES.VENDOR]}>{children}</RoleLayout>;
}
