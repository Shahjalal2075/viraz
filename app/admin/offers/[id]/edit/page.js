import { notFound } from "next/navigation";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { getOfferForEdit } from "@/lib/data/offers";
import { OfferForm } from "@/components/offers/offer-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Edit offer" };

export default async function EditOfferPage({ params }) {
  await requireRole(...ADMIN_ROLES);
  const { id } = await params;
  const offer = await getOfferForEdit(id, undefined);
  if (!offer) notFound();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Edit offer</h1>
      <Card>
        <CardContent>
          <OfferForm key={offer.id} offer={offer} mode="admin" cancelHref="/admin/offers" />
        </CardContent>
      </Card>
    </div>
  );
}
