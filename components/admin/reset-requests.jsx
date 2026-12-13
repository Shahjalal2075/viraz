"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { resetPasswordAction } from "@/app/actions/admin";
import { useActionForm } from "@/hooks/use-action-form";
import { ROLE_LABELS } from "@/lib/auth/constants";
import { formatDateTime } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/forms/submit-button";

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // clipboard blocked: user can still select the text
        }
      }}
    >
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export function ResetRequests({ requests }) {
  const [state, formAction, onSubmit, pending] = useActionForm(resetPasswordAction, {});

  return (
    <div className="grid gap-4">
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}

      {state.done ? (
        <Alert variant="success" className="grid gap-2">
          <p>
            Password reset for <strong>{state.done.userName}</strong>. Tell them this new
            password now. It is shown only once.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded bg-background px-3 py-1.5 text-base font-semibold tracking-wide">
              {state.done.tempPassword}
            </code>
            <CopyButton text={state.done.tempPassword} />
          </div>
        </Alert>
      ) : null}

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No pending password reset requests.
          </CardContent>
        </Card>
      ) : (
        requests.map((r) => (
          <Card key={r.id} className="py-4">
            <CardContent className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
              <div className="grid gap-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-semibold">{r.user.name}</span>
                  <Badge variant="secondary">{ROLE_LABELS[r.user.role]}</Badge>
                </div>
                <p className="text-muted-foreground">
                  {r.user.phone} · {r.user.email} · @{r.user.username}
                </p>
                <p className="text-xs text-muted-foreground">Requested {formatDateTime(r.createdAt)}</p>
              </div>
              <form action={formAction} onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input type="hidden" name="requestId" value={r.id} />
                <Input
                  name="newPassword"
                  placeholder="New password (empty = generate)"
                  autoComplete="off"
                  className="sm:w-64"
                />
                <SubmitButton pending={pending} pendingText="Resetting...">Reset password</SubmitButton>
              </form>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
