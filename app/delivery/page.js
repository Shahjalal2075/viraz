import { ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Dashboard" };

export default async function DeliveryHomePage() {
  const user = await requireRole(ROLES.DELIVERY_MAN);
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-sm text-muted-foreground">Delivery dashboard</p>
      </div>
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Your delivery dashboard will appear here.
        </CardContent>
      </Card>
    </div>
  );
}
