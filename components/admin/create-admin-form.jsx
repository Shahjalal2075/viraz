"use client";

import { createAdminAction } from "@/app/actions/admin";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function CreateAdminForm() {
  const [state, formAction, onSubmit, pending] = useActionForm(createAdminAction, {});
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" htmlFor="admin-name" error={errors.name}>
          <Input id="admin-name" name="name" defaultValue={v.name ?? ""} aria-invalid={errors.name ? true : undefined} required />
        </FormField>
        <FormField label="Username" htmlFor="admin-username" error={errors.username}>
          <Input id="admin-username" name="username" defaultValue={v.username ?? ""} aria-invalid={errors.username ? true : undefined} required />
        </FormField>
        <FormField label="Mobile number" htmlFor="admin-phone" error={errors.phone}>
          <Input id="admin-phone" name="phone" type="tel" defaultValue={v.phone ?? ""} aria-invalid={errors.phone ? true : undefined} required />
        </FormField>
        <FormField label="Email" htmlFor="admin-email" error={errors.email}>
          <Input id="admin-email" name="email" type="email" defaultValue={v.email ?? ""} aria-invalid={errors.email ? true : undefined} required />
        </FormField>
        <FormField label="Password" htmlFor="admin-password" error={errors.password} hint="At least 8 characters">
          <Input id="admin-password" name="password" type="password" autoComplete="new-password" aria-invalid={errors.password ? true : undefined} required />
        </FormField>
        <FormField label="Confirm password" htmlFor="admin-confirm" error={errors.confirmPassword}>
          <Input id="admin-confirm" name="confirmPassword" type="password" autoComplete="new-password" aria-invalid={errors.confirmPassword ? true : undefined} required />
        </FormField>
      </div>
      <SubmitButton pending={pending} className="w-full sm:w-fit" pendingText="Creating...">
        Add admin
      </SubmitButton>
    </form>
  );
}
