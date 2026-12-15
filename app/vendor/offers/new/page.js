import { requireApprovedVendor } from "@/lib/auth/dal";
import { OfferForm } from "@/components/offers/offer-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "New offer" };

export default async function NewOfferPage() {
  const user = await requireApprovedVendor();
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">New offer</h1>
      <Card>
        <CardContent>
          <OfferForm mode="vendor" cancelHref="/vendor/offers" />
        </CardContent>
      </Card>
    </div>
  );
}
