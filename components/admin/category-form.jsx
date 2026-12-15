"use client";

import { useEffect, useRef } from "react";
import { saveCategoryAction } from "@/app/actions/catalog";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ImageUploader } from "@/components/uploads/image-uploader";

export function CategoryForm({ category, onDone }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveCategoryAction, {});
  const formRef = useRef(null);
  const e = state.fieldErrors ?? {};
  const idp = category?.id ?? "new";

  useEffect(() => {
    if (!state.success) return;
    if (category) onDone?.();
    else formRef.current?.reset();
  }, [state, category, onDone]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success && !category ? <Alert variant="success">{state.success}</Alert> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Category name" htmlFor={`cat-name-${idp}`} error={e.name}>
          <Input id={`cat-name-${idp}`} name="name" defaultValue={category?.name ?? ""} aria-invalid={e.name ? true : undefined} required />
        </FormField>
        <FormField label="Commission (%)" htmlFor={`cat-rate-${idp}`} error={e.commissionRate} hint="Empty = default rate">
          <Input id={`cat-rate-${idp}`} name="commissionRate" inputMode="decimal" defaultValue={category?.commissionRate ?? ""} />
        </FormField>
        <FormField label="Order on homepage" htmlFor={`cat-order-${idp}`} error={e.sortOrder} hint="Smaller comes first">
          <Input id={`cat-order-${idp}`} name="sortOrder" inputMode="numeric" defaultValue={String(category?.sortOrder ?? 0)} />
        </FormField>
      </div>
      <ImageUploader purpose="category-image" name="image" label="Picture (optional)" defaultUrl={category?.imageUrl ?? ""} error={e.imageUrl} />
      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Saving...">
          {category ? "Save changes" : "Add category"}
        </SubmitButton>
        {category ? (
          <button type="button" className="text-sm text-muted-foreground hover:underline" onClick={() => onDone?.()}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
