import { requireApprovedVendor } from "@/lib/auth/dal";
import { getVendorByUserId } from "@/lib/data/vendors";
import { ShopSettingsForm } from "@/components/vendor/shop-settings-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Shop settings" };

export default async function ShopSettingsPage() {
  const user = await requireApprovedVendor();
  const vendor = await getVendorByUserId(user.id);
  const shop = {
    logoUrl: vendor.logoUrl, logoPublicId: vendor.logoPublicId, bannerUrl: vendor.bannerUrl, bannerPublicId: vendor.bannerPublicId,
    shopPhone: vendor.shopPhone, description: vendor.description, policy: vendor.policy,
    bankName: vendor.bankName, bankAccountName: vendor.bankAccountName, bankAccountNumber: vendor.bankAccountNumber,
    mobileBankingType: vendor.mobileBankingType, mobileBankingNumber: vendor.mobileBankingNumber,
  };
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Shop settings</h1>
        <p className="text-sm text-muted-foreground">{vendor.shopName}. Your shop name, address and documents can only be changed by the admin.</p>
      </div>
      <Card>
        <CardContent>
          <ShopSettingsForm shop={shop} />
        </CardContent>
      </Card>
    </div>
  );
}
