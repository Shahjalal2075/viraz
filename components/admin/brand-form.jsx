"use client";

import { useEffect, useRef } from "react";
import { saveBrandAction } from "@/app/actions/catalog";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

export function BrandForm({ brand, onDone }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveBrandAction, {});
  const formRef = useRef(null);
  const e = state.fieldErrors ?? {};
  const idp = brand?.id ?? "new";

  useEffect(() => {
    if (!state.success) return;
    if (brand) onDone?.();
    else formRef.current?.reset();
  }, [state, brand, onDone]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {brand ? <input type="hidden" name="id" value={brand.id} /> : null}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success && !brand ? <Alert variant="success">{state.success}</Alert> : null}
      <FormField label="Brand name" htmlFor={`brand-name-${idp}`} error={e.name}>
        <Input id={`brand-name-${idp}`} name="name" defaultValue={brand?.name ?? ""} className="sm:w-80" aria-invalid={e.name ? true : undefined} required />
      </FormField>
      <ImageUploader purpose="brand-logo" name="logo" label="Logo (optional)" defaultUrl={brand?.logoUrl ?? ""} error={e.logoUrl} />
      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Saving...">
          {brand ? "Save changes" : "Add brand"}
        </SubmitButton>
        {brand ? (
          <button type="button" className="text-sm text-muted-foreground hover:underline" onClick={() => onDone?.()}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
