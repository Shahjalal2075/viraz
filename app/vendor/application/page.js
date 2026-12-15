import { redirect } from "next/navigation";
import { ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { getAreaChain, getDivisions } from "@/lib/data/locations";
import { getVendorByUserId } from "@/lib/data/vendors";
import { ApplicationForm } from "@/components/vendor/application-form";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Shop application" };

export default async function ApplicationPage() {
  const user = await requireRole(ROLES.VENDOR);
  const vendor = await getVendorByUserId(user.id);
  // sent and waiting, approved or suspended: nothing to fill in
  if (vendor && vendor.status !== "REJECTED") redirect("/vendor");

  const [divisions, location] = await Promise.all([getDivisions(), vendor ? getAreaChain(vendor.areaId) : null]);
  const defaults = vendor
    ? {
        shopName: vendor.shopName, shopPhone: vendor.shopPhone, description: vendor.description, addressLine: vendor.addressLine,
        logoUrl: vendor.logoUrl, logoPublicId: vendor.logoPublicId, bannerUrl: vendor.bannerUrl, bannerPublicId: vendor.bannerPublicId,
        bankName: vendor.bankName, bankAccountName: vendor.bankAccountName, bankAccountNumber: vendor.bankAccountNumber,
        mobileBankingType: vendor.mobileBankingType, mobileBankingNumber: vendor.mobileBankingNumber,
        documentType: vendor.documentType, documentNumber: vendor.documentNumber, documentUrl: vendor.documentUrl, documentPublicId: vendor.documentPublicId,
      }
    : {};

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{vendor ? "Fix and send again" : "Shop application"}</h1>
        <p className="text-sm text-muted-foreground">Fields marked * are required.</p>
      </div>
      {vendor ? (
        <Alert variant="destructive">
          Rejected: {vendor.rejectReason}
        </Alert>
      ) : null}
      <Card>
        <CardContent>
          <ApplicationForm divisions={divisions} defaults={defaults} location={location ?? undefined} />
        </CardContent>
      </Card>
    </div>
  );
}
