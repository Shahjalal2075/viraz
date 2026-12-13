import { ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Dashboard" };

export default async function MyaccountHomePage() {
  const user = await requireRole(ROLES.CUSTOMER);
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-sm text-muted-foreground">My account dashboard</p>
      </div>
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Your orders, addresses and wishlist will appear here.
        </CardContent>
      </Card>
    </div>
  );
}
