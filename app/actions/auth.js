"use server";

import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth/constants";
import { createSession, destroySession } from "@/lib/auth/session";
import { authenticate, registerCustomer, requestPasswordReset } from "@/lib/auth/service";
import {
  customerSignupSchema,
  fieldErrors,
  forgotPasswordSchema,
  loginSchema,
} from "@/lib/validation/auth";

const str = (formData, key) => String(formData.get(key) ?? "");

export async function loginAction(_prev, formData) {
  const values = { identifier: str(formData, "identifier") };
  const parsed = loginSchema.safeParse({
    identifier: values.identifier,
    password: str(formData, "password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const result = await authenticate(parsed.data.identifier, parsed.data.password);
  if (result.error) return { error: result.error, values };

  await createSession(result.user);
  redirect(safeNextPath(str(formData, "next"), result.user.role));
}

export async function signupAction(_prev, formData) {
  const values = {
    name: str(formData, "name"),
    phone: str(formData, "phone"),
    email: str(formData, "email"),
    username: str(formData, "username"),
    addressLine: str(formData, "addressLine"),
    areaId: str(formData, "areaId"),
  };
  const parsed = customerSignupSchema.safeParse({
    ...values,
    password: str(formData, "password"),
    confirmPassword: str(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const result = await registerCustomer(parsed.data);
  if (result.fieldErrors || result.error) {
    return { fieldErrors: result.fieldErrors, error: result.error, values };
  }

  await createSession(result.user);
  redirect("/account");
}

export async function forgotPasswordAction(_prev, formData) {
  const identifier = str(formData, "identifier");
  const parsed = forgotPasswordSchema.safeParse({ identifier });
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values: { identifier } };
  }
  await requestPasswordReset(parsed.data.identifier);
  // Same message whether the account exists or not.
  return { done: true, values: { identifier } };
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
