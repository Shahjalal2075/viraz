import Link from "next/link";
import { ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { countPendingResetRequests } from "@/lib/auth/service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Overview" };

export default async function AdminHomePage() {
  const user = await requireRole(...ADMIN_ROLES);
  const pendingResets = await countPendingResetRequests(user);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-sm text-muted-foreground">{ROLE_LABELS[user.role]} dashboard</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/password-resets">
          <Card className="transition-colors hover:bg-accent/40">
            <CardHeader>
              <CardDescription>Pending password resets</CardDescription>
              <CardTitle className="text-3xl">{pendingResets}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">Open requests from users</CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
