"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteOfferAction, toggleOfferAction } from "@/app/actions/offers";
import { ConfirmActionButton, ToggleButton } from "@/components/admin/action-buttons";
import { Button } from "@/components/ui/button";

export function OfferActions({ id, title, isActive, basePath }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`${basePath}/${id}/edit`}>
          <Pencil /> Edit
        </Link>
      </Button>
      <ToggleButton action={toggleOfferAction} fields={{ id }} on={isActive} onLabel="Turn off" offLabel="Turn on" />
      <ConfirmActionButton action={deleteOfferAction} fields={{ id }} message={`Delete ${title}?`} />
    </div>
  );
}
