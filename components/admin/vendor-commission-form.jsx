"use client";

import { setVendorCommissionAction } from "@/app/actions/admin-vendors";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function VendorCommissionForm({ vendorId, rate }) {
  const [state, formAction, onSubmit, pending] = useActionForm(setVendorCommissionAction, {});
  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-3">
      <input type="hidden" name="vendorId" value={vendorId} />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}
      <FormField label="This shop's commission (%)" htmlFor="commissionRate" hint="Leave empty to use the category rate, or the default rate if the category has none.">
        <Input id="commissionRate" name="commissionRate" inputMode="decimal" defaultValue={rate === null ? "" : String(rate)} className="sm:w-40" />
      </FormField>
      <SubmitButton pending={pending} className="w-fit" pendingText="Saving...">
        Save commission
      </SubmitButton>
    </form>
  );
}
