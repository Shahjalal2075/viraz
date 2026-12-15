"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { deleteBannerAction, toggleBannerAction } from "@/app/actions/catalog";
import { ConfirmActionButton, ToggleButton } from "@/components/admin/action-buttons";
import { BannerForm } from "@/components/admin/banner-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function BannerItem({ banner }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <Card className="py-4">
        <CardContent>
          <BannerForm banner={banner} onDone={() => setEditing(false)} />
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className={banner.isActive ? "py-4" : "py-4 opacity-70"}>
      <CardContent className="grid gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={banner.imageUrl} alt={banner.title ?? "Banner"} className="max-h-40 w-full rounded-md border object-cover" />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid gap-0.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{banner.title ?? "No title"}</span>
              {!banner.isActive ? <Badge variant="secondary">Off</Badge> : null}
            </div>
            <span className="text-muted-foreground">
              Order {banner.sortOrder}
              {banner.linkUrl ? ` · opens ${banner.linkUrl}` : ""}
            </span>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil /> Edit
            </Button>
            <ToggleButton action={toggleBannerAction} fields={{ id: banner.id }} on={banner.isActive} onLabel="Turn off" offLabel="Turn on" />
            <ConfirmActionButton action={deleteBannerAction} fields={{ id: banner.id }} message="Delete this banner?" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
