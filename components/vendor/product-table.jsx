import Link from "next/link";
import { ProductStatusBadge } from "@/components/admin/status-badge";
import { AdminProductActions, FeaturedMark, VendorProductActions } from "@/components/vendor/product-actions";
import { Badge } from "@/components/ui/badge";

const money = (n) => `${Number.isInteger(n) ? n : n.toFixed(2)} Tk`;

// Shared by the vendor's "My products" and the admin's "Products" lists.
export function ProductTable({ rows, mode }) {
  const isAdmin = mode === "admin";
  return (
    <div className="grid gap-3">
      {rows.map((p) => (
        <div key={p.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt="" className="size-16 shrink-0 rounded-md border object-cover" />
            ) : (
              <div className="size-16 shrink-0 rounded-md border bg-muted" />
            )}
            <div className="grid min-w-0 gap-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={isAdmin ? `/admin/products/${p.id}/edit` : `/vendor/products/${p.id}/edit`} className="truncate text-base font-semibold hover:underline">
                  {p.name}
                </Link>
                <ProductStatusBadge status={p.status} />
                {p.isFeatured ? <FeaturedMark /> : null}
              </div>
              <div className="text-muted-foreground">
                {isAdmin ? `${p.shopName} · ` : ""}
                {p.category} ·{" "}
                {p.finalPrice < p.price ? (
                  <>
                    <span className="line-through">{money(p.price)}</span> <span className="font-medium text-foreground">{money(p.finalPrice)}</span>
                  </>
                ) : (
                  money(p.price)
                )}
                {p.unit === "KG" ? " per kg" : ""}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                <span>
                  Stock: {p.totalStock} {p.unit === "KG" ? "kg" : "pcs"}
                </span>
                {p.outOfStock ? <Badge variant="destructive">Out of stock</Badge> : p.lowStock ? <Badge variant="secondary">Low stock</Badge> : null}
              </div>
              {p.status === "REJECTED" ? <div className="text-destructive">Restricted: {p.rejectReason}</div> : null}
            </div>
          </div>
          {isAdmin ? <AdminProductActions id={p.id} name={p.name} status={p.status} isFeatured={p.isFeatured} /> : <VendorProductActions id={p.id} name={p.name} />}
        </div>
      ))}
    </div>
  );
}
