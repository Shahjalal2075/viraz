"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function useRunner() {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  function run(action, fields, onOk) {
    setError("");
    const fd = new FormData();
    for (const [key, value] of Object.entries(fields ?? {})) fd.set(key, value);
    startTransition(async () => {
      const result = await action(fd);
      if (result?.error) setError(result.error);
      else onOk?.(result);
    });
  }
  return { error, setError, pending, run };
}

function ErrorText({ error }) {
  return error ? (
    <p className="mt-1 text-xs text-destructive" role="alert">
      {error}
    </p>
  ) : null;
}

// Two-step button: "Delete" then "Yes, delete".
export function ConfirmActionButton({ action, fields, label = "Delete", confirmLabel = "Yes, delete", message, variant = "outline", size = "sm", icon }) {
  const [asking, setAsking] = useState(false);
  const { error, setError, pending, run } = useRunner();
  if (!asking) {
    return (
      <span>
        <Button type="button" variant={variant} size={size} onClick={() => setAsking(true)} aria-label={label}>
          {icon}
          {size === "icon" ? null : label}
        </Button>
        <ErrorText error={error} />
      </span>
    );
  }
  return (
    <span className="inline-grid">
      <span className="flex flex-wrap items-center gap-2 text-sm">
        {message ? <span>{message}</span> : null}
        <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={() => run(action, fields, () => setAsking(false))}>
          {confirmLabel}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => { setAsking(false); setError(""); }}>
          Cancel
        </Button>
      </span>
      <ErrorText error={error} />
    </span>
  );
}

// One click, sends the opposite of the current state, e.g. isActive="false".
export function ToggleButton({ action, fields, field = "isActive", on, onLabel, offLabel, size = "sm" }) {
  const { error, pending, run } = useRunner();
  return (
    <span>
      <Button type="button" variant="outline" size={size} disabled={pending} onClick={() => run(action, { ...fields, [field]: String(!on) })}>
        {on ? onLabel : offLabel}
      </Button>
      <ErrorText error={error} />
    </span>
  );
}

// Asks for a reason first (restrict a product, reject or suspend a shop).
export function ReasonActionButton({ action, fields, label, confirmLabel, placeholder = "Reason", variant = "outline", size = "sm", minLength = 3 }) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const { error, setError, pending, run } = useRunner();
  if (!asking) {
    return (
      <Button type="button" variant={variant} size={size} onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div className="grid gap-2">
      <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={300} autoFocus />
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={pending || reason.trim().length < minLength}
          onClick={() => run(action, { ...fields, reason }, () => { setAsking(false); setReason(""); })}
        >
          {confirmLabel ?? label}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => { setAsking(false); setError(""); }}>
          Cancel
        </Button>
      </div>
      <ErrorText error={error} />
    </div>
  );
}

// No question asked (approve a shop, allow a product again)
export function PlainActionButton({ action, fields, label, variant = "default", size = "sm" }) {
  const { error, pending, run } = useRunner();
  return (
    <span>
      <Button type="button" variant={variant} size={size} disabled={pending} onClick={() => run(action, fields)}>
        {label}
      </Button>
      <ErrorText error={error} />
    </span>
  );
}
