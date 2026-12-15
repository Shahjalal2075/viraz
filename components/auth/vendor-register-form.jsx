"use client";

import Link from "next/link";
import { vendorRegisterAction } from "@/app/actions/vendor";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function VendorRegisterForm() {
  const [state, formAction, onSubmit, pending] = useActionForm(vendorRegisterAction, {});
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      <FormField label="Your full name" htmlFor="name" error={e.name}>
        <Input id="name" name="name" autoComplete="name" defaultValue={v.name ?? ""} aria-invalid={e.name ? true : undefined} required />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Mobile number" htmlFor="phone" error={e.phone} hint="Example: 01712345678">
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone ?? ""} aria-invalid={e.phone ? true : undefined} required />
        </FormField>
        <FormField label="Email" htmlFor="email" error={e.email}>
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email ?? ""} aria-invalid={e.email ? true : undefined} required />
        </FormField>
      </div>
      <FormField label="Username" htmlFor="username" error={e.username} hint="Letters, numbers or _ (starts with a letter)">
        <Input id="username" name="username" autoComplete="username" defaultValue={v.username ?? ""} aria-invalid={e.username ? true : undefined} required />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Password" htmlFor="password" error={e.password} hint="At least 8 characters">
          <Input id="password" name="password" type="password" autoComplete="new-password" aria-invalid={e.password ? true : undefined} required />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirmPassword" error={e.confirmPassword}>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" aria-invalid={e.confirmPassword ? true : undefined} required />
        </FormField>
      </div>
      <SubmitButton pending={pending} className="w-full" pendingText="Creating account...">
        Create vendor account
      </SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        After this you will fill in your shop details. Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
