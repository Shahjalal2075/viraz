"use client";

import { saveGeneralSettingsAction } from "@/app/actions/settings";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { CheckboxField } from "@/components/forms/checkbox-field";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function GeneralSettingsForm({ settings }) {
  const [state, formAction, onSubmit, pending] = useActionForm(saveGeneralSettingsAction, {});
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-6">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Delivery</h2>
        <CheckboxField
          name="autoAssignEnabled"
          label="Auto assign delivery man"
          description="ON: every delivery man whose route matches can accept the order, the first one to accept gets it. OFF: admin picks the delivery man manually."
          defaultChecked={settings.autoAssignEnabled}
        />
        <FormField
          label="Alert admin if no delivery man accepts within (hours)"
          htmlFor="noAcceptAlertHours"
          error={e.noAcceptAlertHours}
        >
          <Input
            id="noAcceptAlertHours"
            name="noAcceptAlertHours"
            inputMode="numeric"
            defaultValue={String(settings.noAcceptAlertHours)}
            className="sm:w-40"
            aria-invalid={e.noAcceptAlertHours ? true : undefined}
          />
        </FormField>
      </section>

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Returns</h2>
        <CheckboxField
          name="returnSystemEnabled"
          label="Return system ON"
          description="OFF: customers cannot send a return request."
          defaultChecked={settings.returnSystemEnabled}
        />
      </section>

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Commission and payout</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Default commission (%)"
            htmlFor="defaultCommissionPercent"
            error={e.defaultCommissionPercent}
            hint="Taken from the product price only. Delivery charge is Viraz income. Vendor-wise and category-wise rates will override this."
          >
            <Input
              id="defaultCommissionPercent"
              name="defaultCommissionPercent"
              inputMode="decimal"
              defaultValue={String(settings.defaultCommissionPercent)}
              aria-invalid={e.defaultCommissionPercent ? true : undefined}
            />
          </FormField>
          <FormField label="Minimum payout amount (Tk)" htmlFor="minPayoutAmount" error={e.minPayoutAmount} hint="Vendors cannot request less than this.">
            <Input
              id="minPayoutAmount"
              name="minPayoutAmount"
              inputMode="decimal"
              defaultValue={String(settings.minPayoutAmount)}
              aria-invalid={e.minPayoutAmount ? true : undefined}
            />
          </FormField>
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Stock</h2>
        <FormField
          label="Low stock alert at or below"
          htmlFor="lowStockThreshold"
          error={e.lowStockThreshold}
          hint="The dashboard warns when a product's stock is this low."
        >
          <Input
            id="lowStockThreshold"
            name="lowStockThreshold"
            inputMode="numeric"
            defaultValue={String(settings.lowStockThreshold)}
            className="sm:w-40"
            aria-invalid={e.lowStockThreshold ? true : undefined}
          />
        </FormField>
      </section>

      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Saving...">
        Save settings
      </SubmitButton>
    </form>
  );
}
