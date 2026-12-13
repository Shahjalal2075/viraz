"use client";

import { useEffect, useRef } from "react";
import { addLocationsAction } from "@/app/actions/locations";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/forms/submit-button";

export function AddLocationsForm({ level, parentId, placeholder }) {
  const [state, formAction, onSubmit, pending] = useActionForm(addLocationsAction, {});
  const formRef = useRef(null);

  // clear the box after a successful add
  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-2">
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="parentId" value={parentId ?? ""} />
      <Textarea
        name="names"
        rows={3}
        placeholder={placeholder ?? "One name per line"}
        aria-label={`Add ${level} names (one per line)`}
      />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}
      <SubmitButton pending={pending} size="sm" pendingText="Adding...">
        Add
      </SubmitButton>
    </form>
  );
}
