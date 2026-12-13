import { ROLES } from "@/lib/auth/constants";
import { RoleLayout } from "@/components/dashboard/role-layout";

export const metadata = { title: { default: "Delivery", template: "%s | Delivery | Viraz" } };

export default function DeliveryLayout({ children }) {
  return <RoleLayout roles={[ROLES.DELIVERY_MAN]}>{children}</RoleLayout>;
}
