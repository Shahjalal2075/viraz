import { Badge } from "@/components/ui/badge";

const VENDOR = {
  PENDING: ["Waiting", "secondary"],
  APPROVED: ["Approved", "outline"],
  REJECTED: ["Rejected", "destructive"],
  SUSPENDED: ["Suspended", "destructive"],
};

export function VendorStatusBadge({ status }) {
  const [label, variant] = VENDOR[status] ?? [status, "secondary"];
  return <Badge variant={variant}>{label}</Badge>;
}

export function ProductStatusBadge({ status }) {
  return status === "APPROVED" ? <Badge variant="outline">Live</Badge> : <Badge variant="destructive">Restricted</Badge>;
}
