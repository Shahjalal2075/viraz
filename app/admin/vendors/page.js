import Link from "next/link";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { formatDateTime } from "@/lib/format";
import { listVendors } from "@/lib/data/vendors";
import { Pagination } from "@/components/admin/pagination";
import { VendorStatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata = { title: "Vendors" };

const pick = (v) => (typeof v === "string" ? v : "");
const TABS = [
  ["", "All"],
  ["PENDING", "Waiting"],
  ["APPROVED", "Approved"],
  ["REJECTED", "Rejected"],
  ["SUSPENDED", "Suspended"],
];

export default async function VendorsPage({ searchParams }) {
  await requireRole(...ADMIN_ROLES);
  const sp = await searchParams;
  const status = TABS.some(([key]) => key && key === pick(sp.status)) ? pick(sp.status) : "";
  const q = pick(sp.q).trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(pick(sp.page), 10) || 1);

  const { rows, counts, pages, total } = await listVendors({ status: status || undefined, q: q || undefined, page });
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabHref = (key) => `/admin/vendors${key || q ? `?${new URLSearchParams({ ...(key ? { status: key } : {}), ...(q ? { q } : {}) })}` : ""}`;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Vendors</h1>
        <p className="text-sm text-muted-foreground">Open a shop to approve, reject or suspend it.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {TABS.map(([key, label]) => (
            <Link key={key} href={tabHref(key)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium", status === key ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/60")}>
              {label} ({key ? counts[key] ?? 0 : all})
            </Link>
          ))}
        </div>
        <form className="flex gap-2" action="/admin/vendors">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <input name="q" defaultValue={q} placeholder="Search shop, owner or phone" aria-label="Search vendors" className="h-9 w-64 rounded-md border border-input bg-transparent px-3 text-sm" />
          <Button type="submit" variant="outline" size="sm">
            Search
          </Button>
        </form>
      </div>

      <Card className="py-0">
        <CardContent className="overflow-x-auto p-0">
          {rows.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No vendors found.</p>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Shop</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Applied</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((v) => (
                  <tr key={v.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/vendors/${v.id}`} className="font-medium hover:underline">
                        {v.shopName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{v.ownerName}</div>
                      <div className="text-xs">{v.ownerPhone}</div>
                    </td>
                    <td className="px-4 py-3">{v.district}</td>
                    <td className="px-4 py-3">{v.productCount}</td>
                    <td className="px-4 py-3">
                      <VendorStatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDateTime(v.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">{total} vendor(s)</p>
      <Pagination page={page} pages={pages} basePath="/admin/vendors" params={{ status, q }} />
    </div>
  );
}
