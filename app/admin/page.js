import Link from "next/link";
import { ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { countPendingResetRequests } from "@/lib/auth/service";
import { getProductCounts } from "@/lib/data/products";
import { getLowStock } from "@/lib/data/stock";
import { listVendors } from "@/lib/data/vendors";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Overview" };

export default async function AdminHomePage() {
  const user = await requireRole(...ADMIN_ROLES);
  const [pendingResets, vendors, counts, low] = await Promise.all([
    countPendingResetRequests(user),
    listVendors({ status: "PENDING" }),
    getProductCounts(),
    getLowStock({ limit: 8 }),
  ]);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-sm text-muted-foreground">{ROLE_LABELS[user.role]} dashboard</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/vendors?status=PENDING">
          <Card className="transition-colors hover:bg-accent/40">
            <CardHeader>
              <CardDescription>Shops waiting for approval</CardDescription>
              <CardTitle className="text-3xl">{vendors.total}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">Open the applications</CardContent>
          </Card>
        </Link>
        <Link href="/admin/products">
          <Card className="transition-colors hover:bg-accent/40">
            <CardHeader>
              <CardDescription>Live products</CardDescription>
              <CardTitle className="text-3xl">{counts.live}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{counts.restricted} restricted</CardContent>
          </Card>
        </Link>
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
    
      <Card>
        <CardHeader>
          <CardTitle>Low stock</CardTitle>
          <CardDescription>
            {low.total} item(s) with {low.threshold} or less left.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {low.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing is running low.</p>
          ) : (
            <ul className="grid gap-2 text-sm">
              {low.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
                  <Link href={`/admin/products/${item.productId}/edit`} className="min-w-0 truncate font-medium hover:underline">
                    {item.productName}
                    {item.label ? <span className="text-muted-foreground"> · {item.label}</span> : null}
                    <span className="text-muted-foreground"> · {item.shopName}</span>
                  </Link>
                  {item.stock <= 0 ? <Badge variant="destructive">Out of stock</Badge> : <Badge variant="secondary">{item.stock} {item.unit === "KG" ? "kg" : "left"}</Badge>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
