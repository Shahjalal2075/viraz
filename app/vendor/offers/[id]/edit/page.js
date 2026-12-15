import { notFound } from "next/navigation";
import { requireApprovedVendor } from "@/lib/auth/dal";
import { getOfferForEdit } from "@/lib/data/offers";
import { OfferForm } from "@/components/offers/offer-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Edit offer" };

export default async function EditOfferPage({ params }) {
  const user = await requireApprovedVendor();
  const { id } = await params;
  const offer = await getOfferForEdit(id, user.vendor.id);
  if (!offer) notFound();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Edit offer</h1>
      <Card>
        <CardContent>
          <OfferForm key={offer.id} offer={offer} mode="vendor" cancelHref="/vendor/offers" />
        </CardContent>
      </Card>
    </div>
  );
}
