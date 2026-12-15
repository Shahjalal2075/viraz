import { notFound } from "next/navigation";
import { requireApprovedVendor } from "@/lib/auth/dal";
import { getCatalogOptions } from "@/lib/data/catalog";
import { getProductForEdit } from "@/lib/data/products";
import { ProductForm } from "@/components/vendor/product-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }) {
  const user = await requireApprovedVendor();
  const { id } = await params;
  const [product, options] = await Promise.all([getProductForEdit(id, user.vendor.id), getCatalogOptions()]);
  if (!product) notFound();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Edit product</h1>
      <Card>
        <CardContent>
          {/* key = reset the form if you open another product */}
          <ProductForm key={product.id} options={options} product={product} mode="vendor" cancelHref="/vendor/products" />
        </CardContent>
      </Card>
    </div>
  );
}
