"use client";

import { updateShopSettingsAction } from "@/app/actions/vendor";
import { useActionForm } from "@/hooks/use-action-form";
import { PayoutFields } from "@/components/vendor/payout-fields";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

export function ShopSettingsForm({ shop }) {
  const [state, formAction, onSubmit, pending] = useActionForm(updateShopSettingsAction, {});
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-8">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Shop page</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploader purpose="vendor-logo" name="logo" label="Shop logo" required defaultUrl={shop.logoUrl ?? ""} defaultPublicId={shop.logoPublicId ?? ""} error={e.logoUrl ?? e.logoPublicId} />
          <ImageUploader purpose="vendor-banner" name="banner" label="Shop banner" defaultUrl={shop.bannerUrl ?? ""} defaultPublicId={shop.bannerPublicId ?? ""} error={e.bannerUrl} />
        </div>
        <FormField label="Shop phone" htmlFor="shopPhone" error={e.shopPhone}>
          <Input id="shopPhone" name="shopPhone" type="tel" defaultValue={shop.shopPhone ?? ""} className="sm:w-64" />
        </FormField>
        <FormField label="About your shop" htmlFor="description" error={e.description}>
          <Textarea id="description" name="description" rows={3} defaultValue={shop.description ?? ""} />
        </FormField>
        <FormField label="Shop policy" htmlFor="policy" error={e.policy} hint="Return, exchange and delivery rules customers will see on your shop page">
          <Textarea id="policy" name="policy" rows={5} defaultValue={shop.policy ?? ""} />
        </FormField>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Payout details</h2>
        <PayoutFields defaults={shop} errors={e} />
      </section>

      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Saving...">
        Save shop settings
      </SubmitButton>
    </form>
  );
}
