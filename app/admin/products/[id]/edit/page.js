import { notFound } from "next/navigation";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { getCatalogOptions } from "@/lib/data/catalog";
import { getProductForEdit } from "@/lib/data/products";
import { ProductForm } from "@/components/vendor/product-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Edit product" };

export default async function AdminEditProductPage({ params }) {
  await requireRole(...ADMIN_ROLES);
  const { id } = await params;
  const [product, options] = await Promise.all([getProductForEdit(id), getCatalogOptions()]);
  if (!product) notFound();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Edit product</h1>
      <Card>
        <CardContent>
          <ProductForm key={product.id} options={options} product={product} mode="admin" cancelHref="/admin/products" />
        </CardContent>
      </Card>
    </div>
  );
}
