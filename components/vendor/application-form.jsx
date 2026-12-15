"use client";

import { submitApplicationAction } from "@/app/actions/vendor";
import { useActionForm } from "@/hooks/use-action-form";
import { PayoutFields } from "@/components/vendor/payout-fields";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { LocationSelect } from "@/components/forms/location-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

// The shop application. Also used to send it again after a rejection (defaults = old answers).
export function ApplicationForm({ divisions, defaults = {}, location }) {
  const [state, formAction, onSubmit, pending] = useActionForm(submitApplicationAction, {});
  const e = state.fieldErrors ?? {};
  const d = defaults;

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-8">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Shop</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Shop name" htmlFor="shopName" error={e.shopName}>
            <Input id="shopName" name="shopName" defaultValue={d.shopName ?? ""} aria-invalid={e.shopName ? true : undefined} required />
          </FormField>
          <FormField label="Shop phone (optional)" htmlFor="shopPhone" error={e.shopPhone}>
            <Input id="shopPhone" name="shopPhone" type="tel" defaultValue={d.shopPhone ?? ""} aria-invalid={e.shopPhone ? true : undefined} />
          </FormField>
        </div>
        <FormField label="About your shop (optional)" htmlFor="description" error={e.description}>
          <Textarea id="description" name="description" rows={3} defaultValue={d.description ?? ""} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploader purpose="vendor-logo" name="logo" label="Shop logo" required defaultUrl={d.logoUrl ?? ""} defaultPublicId={d.logoPublicId ?? ""} error={e.logoUrl ?? e.logoPublicId} />
          <ImageUploader purpose="vendor-banner" name="banner" label="Shop banner (optional)" defaultUrl={d.bannerUrl ?? ""} defaultPublicId={d.bannerPublicId ?? ""} error={e.bannerUrl} />
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Shop address</h2>
        <LocationSelect divisions={divisions} defaults={location} error={e.areaId} />
        <FormField label="Address" htmlFor="addressLine" error={e.addressLine} hint="Where the delivery man will collect the products">
          <Textarea id="addressLine" name="addressLine" rows={2} defaultValue={d.addressLine ?? ""} aria-invalid={e.addressLine ? true : undefined} required />
        </FormField>
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Payout details</h2>
        <PayoutFields defaults={d} errors={e} />
      </section>

      <section className="grid gap-4">
        <h2 className="text-base font-semibold">Verification</h2>
        <p className="text-sm text-muted-foreground">Only the Viraz admin can see this document.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Document" htmlFor="documentType" error={e.documentType}>
            <NativeSelect id="documentType" name="documentType" defaultValue={d.documentType ?? "TRADE_LICENSE"}>
              <option value="TRADE_LICENSE">Trade license</option>
              <option value="NID">National ID (NID)</option>
            </NativeSelect>
          </FormField>
          <FormField label="Document number" htmlFor="documentNumber" error={e.documentNumber}>
            <Input id="documentNumber" name="documentNumber" defaultValue={d.documentNumber ?? ""} aria-invalid={e.documentNumber ? true : undefined} required />
          </FormField>
        </div>
        <ImageUploader purpose="vendor-document" name="document" label="Picture of the document" required isPrivate defaultUrl={d.documentUrl ?? ""} defaultPublicId={d.documentPublicId ?? ""} error={e.documentUrl ?? e.documentPublicId} hint="A clear photo or scan." />
      </section>

      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Sending...">
        Send application
      </SubmitButton>
    </form>
  );
}
