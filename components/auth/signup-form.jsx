"use client";

import Link from "next/link";
import { signupAction } from "@/app/actions/auth";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { LocationSelect } from "@/components/forms/location-select";
import { SubmitButton } from "@/components/forms/submit-button";

export function SignupForm({ divisions }) {
  const [state, formAction, onSubmit, pending] = useActionForm(signupAction, {});
  const errors = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}

      <FormField label="Full name" htmlFor="name" error={errors.name}>
        <Input id="name" name="name" autoComplete="name" defaultValue={v.name ?? ""} aria-invalid={errors.name ? true : undefined} required />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Mobile number" htmlFor="phone" error={errors.phone} hint="Example: 01712345678">
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone ?? ""} aria-invalid={errors.phone ? true : undefined} required />
        </FormField>
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email ?? ""} aria-invalid={errors.email ? true : undefined} required />
        </FormField>
      </div>

      <FormField label="Username" htmlFor="username" error={errors.username} hint="Letters, numbers or _ (starts with a letter)">
        <Input id="username" name="username" autoComplete="username" defaultValue={v.username ?? ""} aria-invalid={errors.username ? true : undefined} required />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters">
          <Input id="password" name="password" type="password" autoComplete="new-password" aria-invalid={errors.password ? true : undefined} required />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" aria-invalid={errors.confirmPassword ? true : undefined} required />
        </FormField>
      </div>

      <LocationSelect divisions={divisions} error={errors.areaId} />

      <FormField label="Address" htmlFor="addressLine" error={errors.addressLine} hint="House, road, village, landmark">
        <Textarea id="addressLine" name="addressLine" defaultValue={v.addressLine ?? ""} aria-invalid={errors.addressLine ? true : undefined} required />
      </FormField>

      <SubmitButton pending={pending} className="w-full" pendingText="Creating account...">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Log in
        </Link>
        {" · "}
        <Link href="/vendor-register" className="text-primary hover:underline">
          Sell on Viraz
        </Link>
      </p>
    </form>
  );
}
