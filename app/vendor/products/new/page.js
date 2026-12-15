import { requireApprovedVendor } from "@/lib/auth/dal";
import { getCatalogOptions } from "@/lib/data/catalog";
import { ProductForm } from "@/components/vendor/product-form";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireApprovedVendor();
  const options = await getCatalogOptions();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Add a product</h1>
      {options.categories.length === 0 ? <Alert>The admin has not added any category yet, so you cannot add a product for now.</Alert> : null}
      <Card>
        <CardContent>
          <ProductForm options={options} mode="vendor" cancelHref="/vendor/products" />
        </CardContent>
      </Card>
    </div>
  );
}
