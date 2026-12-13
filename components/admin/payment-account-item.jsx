"use client";

import { useState, useTransition } from "react";
import { Pencil, Power, Trash2 } from "lucide-react";
import { deletePaymentAccountAction, togglePaymentAccountAction } from "@/app/actions/settings";
import { PaymentAccountForm } from "@/components/admin/payment-account-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const TYPE_LABEL = { BKASH: "bKash", NAGAD: "Nagad", BANK: "Bank" };

export function PaymentAccountItem({ account }) {
  const [mode, setMode] = useState("view"); // view | edit | delete
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run(action, fields) {
    setError("");
    const fd = new FormData();
    fd.set("id", account.id);
    for (const [key, value] of Object.entries(fields ?? {})) fd.set(key, value);
    startTransition(async () => {
      const result = await action(fd);
      if (result?.error) setError(result.error);
      else setMode("view");
    });
  }

  if (mode === "edit") {
    return (
      <Card className="py-4">
        <CardContent>
          <PaymentAccountForm account={account} onDone={() => setMode("view")} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={account.isActive ? "py-4" : "py-4 opacity-70"}>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid gap-1 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{TYPE_LABEL[account.type]}</Badge>
            <span className="text-base font-semibold">{account.accountNumber}</span>
            {!account.isActive ? <Badge variant="secondary">Hidden from customers</Badge> : null}
          </div>
          {account.accountName ? <p className="text-muted-foreground">{account.accountName}</p> : null}
          {account.type === "BANK" ? (
            <p className="text-muted-foreground">
              {account.bankName}
              {account.branch ? `, ${account.branch}` : ""}
            </p>
          ) : null}
          {account.note ? <p className="text-xs text-muted-foreground">{account.note}</p> : null}
          {error ? (
            <p className="text-xs text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        {mode === "delete" ? (
          <div className="flex items-center gap-2 text-sm">
            <span>Delete this account?</span>
            <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={() => run(deletePaymentAccountAction)}>
              Yes, delete
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setMode("view")}>
              Cancel
            </Button>
          </div>
        ) : (
          <div className="flex shrink-0">
            <Button type="button" size="icon" variant="ghost" aria-label={`Edit ${account.accountNumber}`} onClick={() => setMode("edit")}>
              <Pencil />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={pending}
              aria-label={account.isActive ? `Hide ${account.accountNumber} from customers` : `Show ${account.accountNumber} to customers`}
              title={account.isActive ? "Hide from customers" : "Show to customers"}
              onClick={() => run(togglePaymentAccountAction, { isActive: String(!account.isActive) })}
            >
              <Power className={account.isActive ? "text-emerald-600" : "text-muted-foreground"} />
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-label={`Delete ${account.accountNumber}`} onClick={() => setMode("delete")}>
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
