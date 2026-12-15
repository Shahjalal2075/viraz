"use client";

import Link from "next/link";
import { useState } from "react";
import { saveOfferAction } from "@/app/actions/offers";
import { useActionForm } from "@/hooks/use-action-form";
import { ProductPicker } from "@/components/offers/product-picker";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

export function OfferForm({ offer, mode = "vendor", cancelHref }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveOfferAction, {});
  const [type, setType] = useState(offer?.discountType ?? "PERCENT");
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-6">
      {offer ? <input type="hidden" name="id" value={offer.id} /> : null}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Offer name" htmlFor="title" error={e.title} hint='Shown on the homepage, for example "Eid Offer"'>
          <Input id="title" name="title" defaultValue={offer?.title ?? ""} aria-invalid={e.title ? true : undefined} required />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Discount" htmlFor="discountType" error={e.discountType}>
            <NativeSelect id="discountType" name="discountType" value={type} onChange={(ev) => setType(ev.target.value)}>
              <option value="PERCENT">Percent (%)</option>
              <option value="FIXED">Fixed (Tk)</option>
            </NativeSelect>
          </FormField>
          <FormField label={type === "PERCENT" ? "Percent" : "Taka"} htmlFor="discountValue" error={e.discountValue}>
            <Input id="discountValue" name="discountValue" inputMode="decimal" defaultValue={offer?.discountValue ?? ""} aria-invalid={e.discountValue ? true : undefined} required />
          </FormField>
        </div>
        <FormField label="Starts (optional)" htmlFor="startsAt" error={e.startsAt}>
          <Input id="startsAt" name="startsAt" type="date" defaultValue={offer?.startsAt ?? ""} />
        </FormField>
        <FormField label="Ends (optional)" htmlFor="endsAt" error={e.endsAt} hint="The offer stops at the end of this day.">
          <Input id="endsAt" name="endsAt" type="date" defaultValue={offer?.endsAt ?? ""} />
        </FormField>
      </div>

      <ImageUploader purpose="offer-image" name="image" label="Offer picture (optional)" defaultUrl={offer?.imageUrl ?? ""} error={e.imageUrl} />

      <p className="text-sm text-muted-foreground">
        If a product also has its own discount, the customer gets whichever discount is bigger (they are not added together).
        {mode === "admin" ? " Vendors lose that part of their price, and commission is taken from the price the customer pays." : " You can only add your own products."}
      </p>

      <ProductPicker initial={offer?.products ?? []} error={e.productIds} showShop={mode === "admin"} />

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pending={pending} pendingText="Saving...">
          {offer ? "Save changes" : "Create offer"}
        </SubmitButton>
        <Link href={cancelHref} className="text-sm text-muted-foreground hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
