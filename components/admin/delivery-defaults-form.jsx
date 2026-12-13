"use client";

import { saveDeliveryDefaultsAction } from "@/app/actions/settings";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { CheckboxField } from "@/components/forms/checkbox-field";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function DeliveryDefaultsForm({ settings }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveDeliveryDefaultsAction, {});
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <FormField
        label="Default delivery charge (Tk)"
        htmlFor="defaultDeliveryCharge"
        error={e.defaultDeliveryCharge}
        hint="Used for every place that has no charge of its own (below)."
      >
        <Input
          id="defaultDeliveryCharge"
          name="defaultDeliveryCharge"
          inputMode="decimal"
          defaultValue={String(settings.defaultDeliveryCharge)}
          className="sm:w-48"
          aria-invalid={e.defaultDeliveryCharge ? true : undefined}
        />
      </FormField>

      <CheckboxField
        name="kgChargeEnabled"
        label="Charge by weight (kg) for kg products"
        description="OFF: one fixed charge per order from the location. ON: kg products are charged per kg instead (example: 50 Tk per kg and 10 kg = 500 Tk)."
        defaultChecked={settings.kgChargeEnabled}
      />
      <FormField label="Charge per kg (Tk)" htmlFor="kgChargePerKg" error={e.kgChargePerKg}>
        <Input
          id="kgChargePerKg"
          name="kgChargePerKg"
          inputMode="decimal"
          defaultValue={String(settings.kgChargePerKg)}
          className="sm:w-48"
          aria-invalid={e.kgChargePerKg ? true : undefined}
        />
      </FormField>

      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Saving...">
        Save
      </SubmitButton>
    </form>
  );
}
