import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listBrands } from "@/lib/data/catalog";
import { BrandForm } from "@/components/admin/brand-form";
import { BrandItem } from "@/components/admin/brand-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Brands" };

export default async function BrandsPage() {
  await requireRole(...ADMIN_ROLES);
  const brands = await listBrands();
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Brands</h1>
        <p className="text-sm text-muted-foreground">Only the admin adds brands. Vendors pick one (or none) for their product.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Add a brand</CardTitle>
          <CardDescription>Customers can browse products by brand.</CardDescription>
        </CardHeader>
        <CardContent>
          <BrandForm />
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {brands.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">No brand yet.</CardContent>
          </Card>
        ) : (
          brands.map((b) => <BrandItem key={b.id} brand={b} />)
        )}
      </div>
    </div>
  );
}
