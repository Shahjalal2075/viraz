"use client";

import { useEffect, useRef, useState } from "react";
import { savePaymentAccountAction } from "@/app/actions/settings";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function PaymentAccountForm({ account, onDone }) {
  const [state, formAction, onSubmit, pending] = useActionForm(savePaymentAccountAction, {});
  const [type, setType] = useState(account?.type ?? "BKASH");
  const formRef = useRef(null);
  const e = state.fieldErrors ?? {};
  const isBank = type === "BANK";
  const idp = account?.id ?? "new";

  useEffect(() => {
    if (!state.success) return;
    if (account) onDone?.();
    else formRef.current?.reset();
  }, [state, account, onDone]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {account ? <input type="hidden" name="id" value={account.id} /> : null}
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success && !account ? <Alert variant="success">{state.success}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Type" htmlFor={`type-${idp}`} error={e.type}>
          <NativeSelect id={`type-${idp}`} name="type" value={type} onChange={(ev) => setType(ev.target.value)}>
            <option value="BKASH">bKash</option>
            <option value="NAGAD">Nagad</option>
            <option value="BANK">Bank account</option>
          </NativeSelect>
        </FormField>
        <FormField label={isBank ? "Account number" : "Mobile number"} htmlFor={`number-${idp}`} error={e.accountNumber}>
          <Input id={`number-${idp}`} name="accountNumber" defaultValue={account?.accountNumber ?? ""} aria-invalid={e.accountNumber ? true : undefined} required />
        </FormField>
        <FormField label="Account holder name (optional)" htmlFor={`name-${idp}`} error={e.accountName}>
          <Input id={`name-${idp}`} name="accountName" defaultValue={account?.accountName ?? ""} />
        </FormField>
        {isBank ? (
          <>
            <FormField label="Bank name" htmlFor={`bank-${idp}`} error={e.bankName}>
              <Input id={`bank-${idp}`} name="bankName" defaultValue={account?.bankName ?? ""} aria-invalid={e.bankName ? true : undefined} />
            </FormField>
            <FormField label="Branch (optional)" htmlFor={`branch-${idp}`} error={e.branch}>
              <Input id={`branch-${idp}`} name="branch" defaultValue={account?.branch ?? ""} />
            </FormField>
          </>
        ) : null}
      </div>

      <FormField label="Note for customers (optional)" htmlFor={`note-${idp}`} error={e.note} hint='Example: "Send Money, not Payment"'>
        <Textarea id={`note-${idp}`} name="note" rows={2} defaultValue={account?.note ?? ""} />
      </FormField>

      <div className="flex gap-2">
        <SubmitButton pending={pending} pendingText="Saving...">
          {account ? "Save changes" : "Add account"}
        </SubmitButton>
        {account ? (
          <button type="button" className="text-sm text-muted-foreground hover:underline" onClick={() => onDone?.()}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
