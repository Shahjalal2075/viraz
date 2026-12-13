"use client";

import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions/auth";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function ForgotPasswordForm() {
  const [state, formAction, onSubmit, pending] = useActionForm(forgotPasswordAction, {});
  const errors = state.fieldErrors ?? {};

  if (state.done) {
    return (
      <div className="grid gap-4">
        <Alert variant="success">
          Your request has been sent to the admin. The admin will reset your password and
          tell you the new password. Please keep your phone with you.
        </Alert>
        <Link href="/login" className="text-center text-sm text-primary hover:underline">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        Enter your number, email or username. The admin will reset your password and give
        you a new one.
      </p>
      <FormField label="Number, email or username" htmlFor="identifier" error={errors.identifier}>
        <Input
          id="identifier"
          name="identifier"
          autoComplete="username"
          defaultValue={state.values?.identifier ?? ""}
          aria-invalid={errors.identifier ? true : undefined}
          required
        />
      </FormField>
      <SubmitButton pending={pending} className="w-full" pendingText="Sending...">
        Send reset request
      </SubmitButton>
      <Link href="/login" className="text-center text-sm text-muted-foreground hover:underline">
        Back to login
      </Link>
    </form>
  );
}
