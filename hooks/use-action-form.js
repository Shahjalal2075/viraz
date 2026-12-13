"use client";

import { useActionState, useTransition } from "react";

// Like useActionState, but the browser form is NOT auto-reset after submit.
// (React resets a <form action={fn}> after every submit, which blanks dropdowns
// and loses what the user typed when the server returns an error.)
//
// Use:  const [state, formAction, onSubmit, pending] = useActionForm(action, {});
//       <form action={formAction} onSubmit={onSubmit}> ... </form>
// Without JavaScript the plain form action still works.
export function useActionForm(action, initialState) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [, startTransition] = useTransition();

  function onSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    for (const key of [...formData.keys()]) {
      if (key.startsWith("$ACTION_")) formData.delete(key); // React's no-JS helper fields
    }
    startTransition(() => formAction(formData));
  }

  return [state, formAction, onSubmit, pending];
}
