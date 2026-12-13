"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Pencil, Power, Trash2, X } from "lucide-react";
import {
  deleteLocationAction,
  renameLocationAction,
  toggleLocationAction,
} from "@/app/actions/locations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// One row in a location panel: name (click to open what is inside), rename, on/off, delete.
export function LocationItem({ level, item, href, selected, childLabel }) {
  const [mode, setMode] = useState("view"); // view | rename | delete
  const [name, setName] = useState(item.name);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function call(action, extra = {}) {
    setError("");
    const fd = new FormData();
    fd.set("level", level);
    fd.set("id", item.id);
    for (const [key, value] of Object.entries(extra)) fd.set(key, value);
    startTransition(async () => {
      const result = await action(fd);
      if (result?.error) setError(result.error);
      else setMode("view");
    });
  }

  const label = href ? (
    <Link href={href} className="min-w-0 truncate font-medium hover:underline">
      {item.name}
    </Link>
  ) : (
    <span className="min-w-0 truncate font-medium">{item.name}</span>
  );

  return (
    <li className={cn("rounded-md border px-3 py-2", selected && "border-primary bg-accent/40", !item.isActive && "opacity-70")}>
      {mode === "rename" ? (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            call(renameLocationAction, { name });
          }}
        >
          <Input value={name} onChange={(e) => setName(e.target.value)} aria-label={`New name for ${item.name}`} className="h-8" autoFocus />
          <Button type="submit" size="icon" variant="ghost" disabled={pending} aria-label="Save name">
            <Check />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Cancel rename"
            onClick={() => {
              setMode("view");
              setName(item.name);
              setError("");
            }}
          >
            <X />
          </Button>
        </form>
      ) : mode === "delete" ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>
            Delete <strong>{item.name}</strong>?
          </span>
          <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={() => call(deleteLocationAction)}>
            Yes, delete
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => { setMode("view"); setError(""); }}>
            Cancel
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {label}
            {item.children !== null ? (
              <span className="shrink-0 text-xs text-muted-foreground">
                {item.children} {childLabel}
              </span>
            ) : null}
            {!item.isActive ? <Badge variant="secondary">Off</Badge> : null}
          </div>
          <div className="flex shrink-0 items-center">
            <Button type="button" size="icon" variant="ghost" aria-label={`Rename ${item.name}`} title="Rename" onClick={() => setMode("rename")}>
              <Pencil />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={pending}
              aria-label={item.isActive ? `Turn off ${item.name}` : `Turn on ${item.name}`}
              title={item.isActive ? "Turn off (hide from customers)" : "Turn on"}
              onClick={() => call(toggleLocationAction, { isActive: String(!item.isActive) })}
            >
              <Power className={item.isActive ? "text-emerald-600" : "text-muted-foreground"} />
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-label={`Delete ${item.name}`} title="Delete" onClick={() => setMode("delete")}>
              <Trash2 className="text-destructive" />
            </Button>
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
