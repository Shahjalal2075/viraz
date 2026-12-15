"use client";

import { useEffect, useRef } from "react";
import { saveBannerAction } from "@/app/actions/catalog";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

export function BannerForm({ banner, onDone }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveBannerAction, {});
  const formRef = useRef(null);
  const e = state.fieldErrors ?? {};
  const idp = banner?.id ?? "new";

  useEffect(() => {
    if (!state.success) return;
    if (banner) onDone?.();
    else formRef.current?.reset();
  }, [state, banner, onDone]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {banner ? <input type="hidden" name="id" value={banner.id} /> : null}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success && !banner ? <Alert variant="success">{state.success}</Alert> : null}
      <ImageUploader purpose="banner" name="image" label="Banner picture" required defaultUrl={banner?.imageUrl ?? ""} defaultPublicId={banner?.publicId ?? ""} error={e.imageUrl ?? e.imagePublicId} hint="Wide picture, for example 1600 x 600." />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Title (optional)" htmlFor={`b-title-${idp}`} error={e.title}>
          <Input id={`b-title-${idp}`} name="title" defaultValue={banner?.title ?? ""} />
        </FormField>
        <FormField label="Opens (optional)" htmlFor={`b-link-${idp}`} error={e.linkUrl} hint="A page like /offers or a link starting with https://">
          <Input id={`b-link-${idp}`} name="linkUrl" defaultValue={banner?.linkUrl ?? ""} aria-invalid={e.linkUrl ? true : undefined} />
        </FormField>
        <FormField label="Order" htmlFor={`b-order-${idp}`} error={e.sortOrder} hint="Smaller comes first">
          <Input id={`b-order-${idp}`} name="sortOrder" inputMode="numeric" defaultValue={String(banner?.sortOrder ?? 0)} />
        </FormField>
      </div>
      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Saving...">
          {banner ? "Save changes" : "Add banner"}
        </SubmitButton>
        {banner ? (
          <button type="button" className="text-sm text-muted-foreground hover:underline" onClick={() => onDone?.()}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
