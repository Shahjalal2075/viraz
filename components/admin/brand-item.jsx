"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { deleteBrandAction, toggleBrandAction } from "@/app/actions/catalog";
import { ConfirmActionButton, ToggleButton } from "@/components/admin/action-buttons";
import { BrandForm } from "@/components/admin/brand-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function BrandItem({ brand }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <Card className="py-4">
        <CardContent>
          <BrandForm brand={brand} onDone={() => setEditing(false)} />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className={brand.isActive ? "py-4" : "py-4 opacity-70"}>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt="" className="size-12 rounded-md border object-contain" />
          ) : null}
          <div className="grid gap-0.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold">{brand.name}</span>
              {!brand.isActive ? <Badge variant="secondary">Off</Badge> : null}
            </div>
            <span className="text-muted-foreground">{brand.productCount} product(s)</span>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
          <ToggleButton action={toggleBrandAction} fields={{ id: brand.id }} on={brand.isActive} onLabel="Turn off" offLabel="Turn on" />
          <ConfirmActionButton action={deleteBrandAction} fields={{ id: brand.id }} message={`Delete ${brand.name}?`} />
        </div>
      </CardContent>
    </Card>
  );
}
