"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function LoginForm() {
  const [state, formAction, onSubmit, pending] = useActionForm(loginAction, {});
  const next = useSearchParams().get("next") ?? "";
  const errors = state.fieldErrors ?? {};
  const passwordRef = useRef(null);

  // after a failed login, clear the password box (but keep the identifier)
  useEffect(() => {
    if (state.error && passwordRef.current) passwordRef.current.value = "";
  }, [state]);

  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}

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

      <FormField label="Password" htmlFor="password" error={errors.password}>
        <Input
          id="password"
          name="password"
          ref={passwordRef}
          type="password"
          autoComplete="current-password"
          aria-invalid={errors.password ? true : undefined}
          required
        />
      </FormField>

      <SubmitButton pending={pending} className="w-full" pendingText="Logging in...">
        Log in
      </SubmitButton>

      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </Link>
        <Link href="/signup" className="text-muted-foreground hover:underline">
          Create an account
        </Link>
      </div>
    </form>
  );
}
