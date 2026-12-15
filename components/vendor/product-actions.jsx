"use client";

import Link from "next/link";
import { Pencil, Star } from "lucide-react";
import { deleteProductAction, setFeaturedAction, setRestrictedAction } from "@/app/actions/products";
import { ConfirmActionButton, PlainActionButton, ReasonActionButton, ToggleButton } from "@/components/admin/action-buttons";
import { Button } from "@/components/ui/button";

export function VendorProductActions({ id, name }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/vendor/products/${id}/edit`}>
          <Pencil /> Edit
        </Link>
      </Button>
      <ConfirmActionButton action={deleteProductAction} fields={{ id }} message={`Delete ${name}?`} />
    </div>
  );
}

export function AdminProductActions({ id, name, status, isFeatured }) {
  const restricted = status === "REJECTED";
  return (
    <div className="flex flex-wrap items-start gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={`/admin/products/${id}/edit`}>
          <Pencil /> Edit
        </Link>
      </Button>
      {restricted ? (
        <PlainActionButton action={setRestrictedAction} fields={{ id, restricted: "false" }} label="Allow again" variant="outline" />
      ) : (
        <>
          <ReasonActionButton action={setRestrictedAction} fields={{ id, restricted: "true" }} label="Restrict" confirmLabel="Restrict product" placeholder="Why? (the vendor will see this)" />
          <ToggleButton action={setFeaturedAction} fields={{ id }} field="isFeatured" on={isFeatured} onLabel="Unfeature" offLabel="Feature" />
        </>
      )}
      <ConfirmActionButton action={deleteProductAction} fields={{ id }} message={`Remove ${name}?`} label="Remove" />
    </div>
  );
}

export function FeaturedMark() {
  return (
    <span title="Featured on the homepage" className="inline-flex items-center gap-1 text-xs text-amber-600">
      <Star className="size-3.5 fill-current" /> Featured
    </span>
  );
}
