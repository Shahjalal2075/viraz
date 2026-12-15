import Link from "next/link";
import { Plus } from "lucide-react";
import { requireApprovedVendor } from "@/lib/auth/dal";
import { listOffers } from "@/lib/data/offers";
import { OfferList } from "@/components/offers/offer-list";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Offers" };

export default async function OffersPage({ searchParams }) {
  const user = await requireApprovedVendor();
  const sp = await searchParams;
  const offers = await listOffers({ vendorId: user.vendor.id });
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Offers</h1>
          <p className="text-sm text-muted-foreground">A named discount on a group of products. Running offers show on the homepage.</p>
        </div>
        <Button asChild>
          <Link href="/vendor/offers/new">
            <Plus /> New offer
          </Link>
        </Button>
      </div>
      {sp.saved ? <Alert variant="success">Offer saved.</Alert> : null}
      <OfferList offers={offers} basePath="/vendor/offers" showShop={false} />
    </div>
  );
}
