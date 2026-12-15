"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { addAttributeValueAction, deleteAttributeValueAction, updateAttributeValueAction } from "@/app/actions/catalog";
import { ConfirmActionButton } from "@/components/admin/action-buttons";
import { useActionForm } from "@/hooks/use-action-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";

export function AddAttributeValueForm({ attribute }) {
  const [state, formAction, onSubmit, pending] = useActionForm(addAttributeValueAction, {});
  const formRef = useRef(null);
  const e = state.fieldErrors ?? {};
  const isColor = attribute === "Color";

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="grid gap-3">
      <input type="hidden" name="attribute" value={attribute} />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}
      <div className="flex flex-wrap items-end gap-3">
        <FormField label={isColor ? "Colour name" : "Size"} htmlFor={`add-${attribute}`} error={e.value}>
          <Input id={`add-${attribute}`} name="value" className="w-44" placeholder={isColor ? "Red" : "XL"} aria-invalid={e.value ? true : undefined} required />
        </FormField>
        {isColor ? (
          <FormField label="Colour code" htmlFor="add-colorHex" error={e.colorHex}>
            <Input id="add-colorHex" name="colorHex" type="color" defaultValue="#ff0000" className="h-9 w-16 p-1" />
          </FormField>
        ) : null}
        <SubmitButton pending={pending} pendingText="Adding...">
          Add
        </SubmitButton>
      </div>
    </form>
  );
}

export function AttributeValueItem({ attribute, item }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(item.value);
  const [hex, setHex] = useState(item.colorHex ?? "#000000");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isColor = attribute === "Color";

  async function save(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const fd = new FormData();
    fd.set("id", item.id);
    fd.set("attribute", attribute);
    fd.set("value", value);
    fd.set("colorHex", isColor ? hex : "");
    const result = await updateAttributeValueAction(fd);
    setSaving(false);
    if (result?.error) setError(result.error);
    else setEditing(false);
  }

  return (
    <li className="rounded-md border px-3 py-2">
      {editing ? (
        <form onSubmit={save} className="flex flex-wrap items-center gap-2">
          <Input value={value} onChange={(e) => setValue(e.target.value)} aria-label={`New name for ${item.value}`} className="h-8 w-40" autoFocus />
          {isColor ? <Input type="color" value={hex} onChange={(e) => setHex(e.target.value)} aria-label="Colour code" className="h-8 w-14 p-1" /> : null}
          <Button type="submit" size="icon" variant="ghost" disabled={saving} aria-label="Save">
            <Check />
          </Button>
          <Button type="button" size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setEditing(false); setValue(item.value); setError(""); }}>
            <X />
          </Button>
        </form>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isColor && item.colorHex ? <span className="size-4 rounded-full border" style={{ backgroundColor: item.colorHex }} aria-hidden /> : null}
            <span className="font-medium">{item.value}</span>
            <span className="text-xs text-muted-foreground">used in {item.usedCount}</span>
          </div>
          <div className="flex items-start gap-1">
            <Button type="button" size="icon" variant="ghost" aria-label={`Rename ${item.value}`} onClick={() => setEditing(true)}>
              <Pencil />
            </Button>
            <ConfirmActionButton action={deleteAttributeValueAction} fields={{ id: item.id }} label={`Delete ${item.value}`} message={`Delete ${item.value}?`} size="icon" variant="ghost" icon={<span className="text-destructive">✕</span>} />
          </div>
        </div>
      )}
      {error ? (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}
