"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { deleteCategoryAction, toggleCategoryAction } from "@/app/actions/catalog";
import { ConfirmActionButton, ToggleButton } from "@/components/admin/action-buttons";
import { CategoryForm } from "@/components/admin/category-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CategoryItem({ category }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <Card className="py-4">
        <CardContent>
          <CategoryForm category={category} onDone={() => setEditing(false)} />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className={category.isActive ? "py-4" : "py-4 opacity-70"}>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {category.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={category.imageUrl} alt="" className="size-12 rounded-md border object-cover" />
          ) : null}
          <div className="grid gap-0.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold">{category.name}</span>
              {!category.isActive ? <Badge variant="secondary">Off</Badge> : null}
            </div>
            <span className="text-muted-foreground">
              {category.productCount} product(s) · commission {category.commissionRate === null ? "default" : `${category.commissionRate}%`}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
          <ToggleButton action={toggleCategoryAction} fields={{ id: category.id }} on={category.isActive} onLabel="Turn off" offLabel="Turn on" />
          <ConfirmActionButton action={deleteCategoryAction} fields={{ id: category.id }} message={`Delete ${category.name}?`} />
        </div>
      </CardContent>
    </Card>
  );
}
