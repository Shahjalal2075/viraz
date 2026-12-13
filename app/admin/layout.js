import { ADMIN_ROLES } from "@/lib/auth/constants";
import { RoleLayout } from "@/components/dashboard/role-layout";

export const metadata = { title: { default: "Admin", template: "%s | Admin | Viraz" } };

export default function AdminLayout({ children }) {
  return <RoleLayout roles={ADMIN_ROLES}>{children}</RoleLayout>;
}
