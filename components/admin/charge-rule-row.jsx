"use client";

import { useState, useTransition } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { deleteChargeRuleAction, updateChargeRuleAmountAction } from "@/app/actions/settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const LEVEL_LABEL = { division: "Division", district: "District", thana: "Thana", area: "Area" };

export function ChargeRuleRow({ rule }) {
  const [mode, setMode] = useState("view"); // view | edit | delete
  const [amount, setAmount] = useState(String(rule.amount));
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run(action, fields) {
    setError("");
    const fd = new FormData();
    for (const [key, value] of Object.entries(fields)) fd.set(key, value);
    startTransition(async () => {
      const result = await action(fd);
      if (result?.error) setError(result.error);
      else setMode("view");
    });
  }

  return (
    <tr className="border-b last:border-b-0 align-top">
      <td className="px-4 py-3">
        <div className="font-medium">{rule.path}</div>
        {error ? (
          <p className="mt-1 text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </td>
      <td className="px-4 py-3">
        <Badge variant="secondary">{LEVEL_LABEL[rule.level]}</Badge>
      </td>
      <td className="px-4 py-3">
        {mode === "edit" ? (
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              run(updateChargeRuleAmountAction, { level: rule.level, locationId: rule.locationId, amount });
            }}
          >
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" aria-label={`Charge for ${rule.path}`} className="h-8 w-24" autoFocus />
            <Button type="submit" size="icon" variant="ghost" disabled={pending} aria-label="Save charge">
              <Check />
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setMode("view"); setAmount(String(rule.amount)); setError(""); }}>
              <X />
            </Button>
          </form>
        ) : (
          <span className="font-semibold">{rule.amount} Tk</span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        {mode === "delete" ? (
          <div className="flex items-center justify-end gap-2">
            <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={() => run(deleteChargeRuleAction, { id: rule.id })}>
              Yes, delete
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setMode("view")}>
              Cancel
            </Button>
          </div>
        ) : mode === "view" ? (
          <div className="flex justify-end">
            <Button type="button" size="icon" variant="ghost" aria-label={`Edit charge for ${rule.path}`} onClick={() => setMode("edit")}>
              <Pencil />
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-label={`Delete charge for ${rule.path}`} onClick={() => setMode("delete")}>
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        ) : null}
      </td>
    </tr>
  );
}
