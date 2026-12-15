"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const money = (n) => `${Number.isInteger(n) ? n : n.toFixed(2)} Tk`;

// Search products and add them to the offer. Sends one hidden field `productIds` (JSON list).
export function ProductPicker({ initial = [], error, showShop = false }) {
  const [selected, setSelected] = useState(initial);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setSearching(true);
      fetch(`/api/products/search?q=${encodeURIComponent(q)}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : []))
        .then((list) => !cancelled && setResults(list))
        .catch(() => !cancelled && setResults([]))
        .finally(() => !cancelled && setSearching(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  const chosen = new Set(selected.map((p) => p.id));
  return (
    <div className="grid gap-3">
      <input type="hidden" name="productIds" value={JSON.stringify(selected.map((p) => p.id))} />
      <span className="text-sm font-medium">
        Products in this offer <span className="text-destructive">*</span>
      </span>

      {selected.length ? (
        <ul className="flex flex-wrap gap-2">
          {selected.map((p) => (
            <li key={p.id} className="flex items-center gap-1 rounded-full border bg-accent/40 py-1 pl-3 pr-1 text-sm">
              {p.name}
              <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setSelected((list) => list.filter((x) => x.id !== p.id))} className="rounded-full p-1 hover:bg-accent">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No product selected yet.</p>
      )}

      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a product to add" aria-label="Search products to add" className="max-w-md" />
      <ul className="grid max-h-64 gap-1 overflow-y-auto rounded-md border p-1" aria-busy={searching}>
        {results.length === 0 ? (
          <li className="px-3 py-2 text-sm text-muted-foreground">{searching ? "Searching..." : "No product found."}</li>
        ) : (
          results.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 rounded px-3 py-1.5 text-sm hover:bg-accent/40">
              <span className="min-w-0 truncate">
                {p.name}
                <span className="text-muted-foreground">
                  {" "}
                  · {money(p.price)}
                  {p.unit === "KG" ? "/kg" : ""}
                  {showShop ? ` · ${p.shopName}` : ""}
                </span>
              </span>
              <Button type="button" size="sm" variant="outline" disabled={chosen.has(p.id)} onClick={() => setSelected((list) => [...list, p])} aria-label={`Add ${p.name}`}>
                <Plus /> {chosen.has(p.id) ? "Added" : "Add"}
              </Button>
            </li>
          ))
        )}
      </ul>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
