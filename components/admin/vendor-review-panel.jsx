"use client";

import { reviewVendorAction } from "@/app/actions/admin-vendors";
import { PlainActionButton, ReasonActionButton } from "@/components/admin/action-buttons";

export function VendorReviewPanel({ vendorId, status }) {
  const base = { vendorId };
  return (
    <div className="grid gap-3">
      {status === "PENDING" ? (
        <>
          <PlainActionButton action={reviewVendorAction} fields={{ ...base, action: "approve" }} label="Approve shop" />
          <ReasonActionButton action={reviewVendorAction} fields={{ ...base, action: "reject" }} label="Reject" confirmLabel="Reject application" placeholder="Why is it rejected? (the vendor will see this)" />
        </>
      ) : null}
      {status === "APPROVED" ? (
        <ReasonActionButton action={reviewVendorAction} fields={{ ...base, action: "suspend" }} label="Suspend shop" confirmLabel="Suspend shop" placeholder="Why is it suspended? (the vendor will see this)" />
      ) : null}
      {status === "REJECTED" || status === "SUSPENDED" ? (
        <PlainActionButton action={reviewVendorAction} fields={{ ...base, action: "approve" }} label={status === "SUSPENDED" ? "Bring the shop back" : "Approve anyway"} />
      ) : null}
    </div>
  );
}
