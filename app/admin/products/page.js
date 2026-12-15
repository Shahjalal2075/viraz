import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listCategories } from "@/lib/data/catalog";
import { listProducts } from "@/lib/data/products";
import { Pagination } from "@/components/admin/pagination";
import { ProductFilters } from "@/components/vendor/product-filters";
import { ProductTable } from "@/components/vendor/product-table";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Products" };

const pick = (v) => (typeof v === "string" ? v : "");

export default async function AdminProductsPage({ searchParams }) {
  await requireRole(...ADMIN_ROLES);
  const sp = await searchParams;
  const q = pick(sp.q).trim().slice(0, 60);
  const status = ["LIVE", "RESTRICTED"].includes(pick(sp.status)) ? pick(sp.status) : "";
  const categoryId = pick(sp.categoryId);
  const page = Math.max(1, Number.parseInt(pick(sp.page), 10) || 1);

  const [{ rows, pages, total }, categories] = await Promise.all([
    listProducts({ q: q || undefined, status: status || undefined, categoryId: categoryId || undefined, page }),
    listCategories(),
  ]);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Products</h1>
        <p className="text-sm text-muted-foreground">
          Products go live as soon as a vendor adds them. Restrict a product to hide it from customers, edit it, remove it, or feature it on the homepage.
        </p>
      </div>
      {sp.saved ? <Alert variant="success">Product saved. The vendor was told.</Alert> : null}
      <ProductFilters action="/admin/products" q={q} status={status} categoryId={categoryId} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">No product found.</CardContent>
        </Card>
      ) : (
        <ProductTable rows={rows} mode="admin" />
      )}
      <p className="text-xs text-muted-foreground">{total} product(s)</p>
      <Pagination page={page} pages={pages} basePath="/admin/products" params={{ q, status, categoryId }} />
    </div>
  );
}
