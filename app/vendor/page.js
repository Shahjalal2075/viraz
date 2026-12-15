import Link from "next/link";
import { ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { getProductCounts } from "@/lib/data/products";
import { getLowStock } from "@/lib/data/stock";
import { getVendorByUserId } from "@/lib/data/vendors";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Dashboard" };

export default async function VendorHomePage() {
  const user = await requireRole(ROLES.VENDOR);
  const vendor = await getVendorByUserId(user.id);

  const heading = (
    <div>
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="text-sm text-muted-foreground">{vendor ? vendor.shopName : "Vendor dashboard"}</p>
    </div>
  );

  if (!vendor) {
    return (
      <div className="grid gap-6">
        {heading}
        <Card>
          <CardHeader>
            <CardTitle>Open your shop</CardTitle>
            <CardDescription>Tell us about your shop. The Viraz team will check it and approve it.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/vendor/application">Fill in the shop application</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (vendor.status === "PENDING") {
    return (
      <div className="grid gap-6">
        {heading}
        <Alert>Your application is being checked. You will get a notification as soon as it is approved.</Alert>
      </div>
    );
  }

  if (vendor.status === "REJECTED") {
    return (
      <div className="grid gap-6">
        {heading}
        <Alert variant="destructive" className="grid gap-1">
          <strong>Your application was rejected.</strong>
          <span>Reason: {vendor.rejectReason}</span>
        </Alert>
        <div>
          <Button asChild>
            <Link href="/vendor/application">Fix it and send again</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (vendor.status === "SUSPENDED") {
    return (
      <div className="grid gap-6">
        {heading}
        <Alert variant="destructive" className="grid gap-1">
          <strong>Your shop is suspended. Customers cannot see it or its products.</strong>
          <span>Reason: {vendor.suspendReason}</span>
        </Alert>
      </div>
    );
  }

  const [counts, low] = await Promise.all([getProductCounts(vendor.id), getLowStock({ vendorId: vendor.id })]);
  return (
    <div className="grid gap-6">
      {heading}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Live products</CardDescription>
            <CardTitle className="text-3xl">{counts.live}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Restricted by admin</CardDescription>
            <CardTitle className="text-3xl">{counts.restricted}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Low or out of stock</CardDescription>
            <CardTitle className="text-3xl">{low.total}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock alert</CardTitle>
          <CardDescription>Items with {low.threshold} or less left.</CardDescription>
        </CardHeader>
        <CardContent>
          {low.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">All good. Nothing is running low.</p>
          ) : (
            <ul className="grid gap-2 text-sm">
              {low.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
                  <Link href={`/vendor/products/${item.productId}/edit`} className="min-w-0 truncate font-medium hover:underline">
                    {item.productName}
                    {item.label ? <span className="text-muted-foreground"> · {item.label}</span> : null}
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
