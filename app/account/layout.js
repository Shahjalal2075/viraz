import { ROLES } from "@/lib/auth/constants";
import { RoleLayout } from "@/components/dashboard/role-layout";

export const metadata = { title: { default: "My account", template: "%s | Viraz" } };

export default function AccountLayout({ children }) {
  return <RoleLayout roles={[ROLES.CUSTOMER]}>{children}</RoleLayout>;
}
