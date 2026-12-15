import { Button } from "@/components/ui/button";

// Search box + status (+ category for the admin). Plain GET form, so the address keeps the filters.
export function ProductFilters({ action, q, status, categoryId, categories }) {
  const field = "h-9 rounded-md border border-input bg-transparent px-3 text-sm";
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input name="q" defaultValue={q} placeholder="Search by product name" aria-label="Search products" className={`${field} w-64`} />
      <select name="status" defaultValue={status} aria-label="Status" className={field}>
        <option value="">All</option>
        <option value="LIVE">Live</option>
        <option value="RESTRICTED">Restricted</option>
      </select>
      {categories ? (
        <select name="categoryId" defaultValue={categoryId} aria-label="Category" className={field}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      ) : null}
      <Button type="submit" variant="outline" size="sm">
        Filter
      </Button>
    </form>
  );
}
