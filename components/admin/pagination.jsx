import Link from "next/link";
import { Button } from "@/components/ui/button";

// Previous / Next links that keep the other filters in the address.
export function Pagination({ page, pages, basePath, params = {} }) {
  if (pages <= 1) return null;
  const href = (p) => {
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page: p > 1 ? p : "" })) if (v) search.set(k, String(v));
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <Button asChild variant="outline" size="sm" disabled={page <= 1}>
        {page <= 1 ? <span>Previous</span> : <Link href={href(page - 1)}>Previous</Link>}
      </Button>
      <span className="text-muted-foreground">
        Page {page} of {pages}
      </span>
      <Button asChild variant="outline" size="sm" disabled={page >= pages}>
        {page >= pages ? <span>Next</span> : <Link href={href(page + 1)}>Next</Link>}
      </Button>
    </div>
  );
}
