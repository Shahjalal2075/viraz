import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listBanners } from "@/lib/data/banners";
import { BannerForm } from "@/components/admin/banner-form";
import { BannerItem } from "@/components/admin/banner-item";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Banners" };

export default async function BannersPage() {
  await requireRole(...ADMIN_ROLES);
  const rows = await listBanners();
  const banners = rows.map((b) => ({ id: b.id, title: b.title, imageUrl: b.imageUrl, publicId: b.publicId, linkUrl: b.linkUrl, sortOrder: b.sortOrder, isActive: b.isActive }));
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Homepage banners</h1>
        <p className="text-sm text-muted-foreground">The big pictures at the top of the homepage, shown in order.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Add a banner</CardTitle>
          <CardDescription>Turn a banner off to hide it without deleting.</CardDescription>
        </CardHeader>
        <CardContent>
          <BannerForm />
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {banners.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">No banner yet.</CardContent>
          </Card>
        ) : (
          banners.map((b) => <BannerItem key={b.id} banner={b} />)
        )}
      </div>
    </div>
  );
}
