import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { requireApprovedVendor } from "@/lib/auth/dal";
import { listProducts } from "@/lib/data/products";
import { Pagination } from "@/components/admin/pagination";
import { ProductFilters } from "@/components/vendor/product-filters";
import { ProductTable } from "@/components/vendor/product-table";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Products" };

const pick = (v) => (typeof v === "string" ? v : "");

export default async function VendorProductsPage({ searchParams }) {
  const user = await requireApprovedVendor();
  const sp = await searchParams;
  const q = pick(sp.q).trim().slice(0, 60);
  const status = ["LIVE", "RESTRICTED"].includes(pick(sp.status)) ? pick(sp.status) : "";
  const page = Math.max(1, Number.parseInt(pick(sp.page), 10) || 1);
  const { rows, pages, total } = await listProducts({ vendorId: user.vendor.id, q: q || undefined, status: status || undefined, page });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-sm text-muted-foreground">New products go live straight away. The admin can restrict a product if there is a problem.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/vendor/products/bulk">
              <Upload /> Bulk upload (CSV)
            </Link>
          </Button>
          <Button asChild>
            <Link href="/vendor/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        </div>
      </div>

      {sp.saved ? <Alert variant="success">Product saved.{sp.note === "kept" ? " A size/colour that already has orders was kept with 0 stock." : ""}</Alert> : null}

      <ProductFilters action="/vendor/products" q={q} status={status} />

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {q || status ? "No product matches." : "You have not added any product yet."}
          </CardContent>
        </Card>
      ) : (
        <ProductTable rows={rows} mode="vendor" />
      )}
      <p className="text-xs text-muted-foreground">{total} product(s)</p>
      <Pagination page={page} pages={pages} basePath="/vendor/products" params={{ q, status }} />
    </div>
  );
}
