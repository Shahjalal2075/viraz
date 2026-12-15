"use client";

import { importCsvAction } from "@/app/actions/products";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/forms/submit-button";

export function CsvImportForm() {
  const [state, formAction, onSubmit, pending] = useActionForm(importCsvAction, {});
  return (
    <form action={formAction} onSubmit={onSubmit} className="grid gap-4">
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}
      {state.errors?.length ? (
        <Alert variant="destructive" className="grid gap-2">
          <strong>Nothing was added. Fix these and upload again:</strong>
          <ul className="grid gap-1 text-sm">
            {state.errors.map((err, i) => (
              <li key={i}>
                {err.row > 0 ? <span className="font-semibold">Row {err.row}: </span> : null}
                {err.message}
              </li>
            ))}
          </ul>
        </Alert>
      ) : null}
      <div className="grid gap-1.5">
        <label htmlFor="file" className="text-sm font-medium">
          CSV file
        </label>
        <Input id="file" name="file" type="file" accept=".csv,text/csv" className="max-w-md" required />
      </div>
      <SubmitButton pending={pending} className="w-fit" pendingText="Importing...">
        Upload and add products
      </SubmitButton>
    </form>
  );
}
