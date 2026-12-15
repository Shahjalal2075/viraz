import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listCategories } from "@/lib/data/catalog";
import { CategoryForm } from "@/components/admin/category-form";
import { CategoryItem } from "@/components/admin/category-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireRole(...ADMIN_ROLES);
  const categories = await listCategories();
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Categories</h1>
        <p className="text-sm text-muted-foreground">Vendors choose one of these for every product. A category can have its own commission rate.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Add a category</CardTitle>
          <CardDescription>Turn a category off to hide it without deleting.</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryForm />
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {categories.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">No category yet. Vendors cannot add products until you add one.</CardContent>
          </Card>
        ) : (
          categories.map((c) => <CategoryItem key={c.id} category={c} />)
        )}
      </div>
    </div>
  );
}
