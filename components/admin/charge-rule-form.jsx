"use client";

import { setChargeRuleAction } from "@/app/actions/settings";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { LocationLevelPicker } from "@/components/forms/location-level-picker";
import { SubmitButton } from "@/components/forms/submit-button";

export function ChargeRuleForm({ divisions }) {
  const [state, formAction, onSubmit, pending] = useActionForm(setChargeRuleAction, {});
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <LocationLevelPicker divisions={divisions} error={e.level ?? e.locationId} />

      <FormField label="Delivery charge (Tk)" htmlFor="amount" error={e.amount} hint="If this place already has a charge, it is replaced.">
        <Input id="amount" name="amount" inputMode="decimal" className="sm:w-48" aria-invalid={e.amount ? true : undefined} />
      </FormField>

      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Saving...">
        Save charge
      </SubmitButton>
    </form>
  );
}
