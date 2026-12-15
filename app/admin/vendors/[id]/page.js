import Link from "next/link";
import { notFound } from "next/navigation";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { privateImageUrl } from "@/lib/cloudinary";
import { formatDateTime } from "@/lib/format";
import { getVendorDetail } from "@/lib/data/vendors";
import { VendorCommissionForm } from "@/components/admin/vendor-commission-form";
import { VendorReviewPanel } from "@/components/admin/vendor-review-panel";
import { VendorStatusBadge } from "@/components/admin/status-badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Vendor" };

function Row({ label, children }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[11rem_1fr]">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{children || <span className="text-muted-foreground">-</span>}</dd>
    </div>
  );
}

export default async function VendorDetailPage({ params }) {
  await requireRole(...ADMIN_ROLES);
  const { id } = await params;
  const v = await getVendorDetail(id);
  if (!v) notFound();
  const documentLink = privateImageUrl(v.documentPublicId);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{v.shopName}</h1>
        <VendorStatusBadge status={v.status} />
        <Link href="/admin/vendors" className="ml-auto text-sm text-muted-foreground hover:underline">
          All vendors
        </Link>
      </div>

      {v.status === "REJECTED" ? <Alert variant="destructive">Rejected: {v.rejectReason}</Alert> : null}
      {v.status === "SUSPENDED" ? <Alert variant="destructive">Suspended: {v.suspendReason}</Alert> : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Shop</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap gap-4">
                {v.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.logoUrl} alt="Shop logo" className="size-24 rounded-md border object-cover" />
                ) : null}
                {v.bannerUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.bannerUrl} alt="Shop banner" className="h-24 max-w-full rounded-md border object-cover" />
                ) : null}
              </div>
              <dl className="grid gap-3">
                <Row label="Shop name">{v.shopName}</Row>
                <Row label="Shop phone">{v.shopPhone}</Row>
                <Row label="About">{v.description}</Row>
                <Row label="Policy">{v.policy}</Row>
                <Row label="Address">{v.addressLine}</Row>
                <Row label="Location">{v.location}</Row>
                <Row label="Applied">{formatDateTime(v.createdAt)}</Row>
                <Row label="Live products">{String(v.productCount)}</Row>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3">
                <Row label="Name">{v.user.name}</Row>
                <Row label="Mobile">{v.user.phone}</Row>
                <Row label="Email">{v.user.email}</Row>
                <Row label="Username">@{v.user.username}</Row>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payout details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3">
                <Row label="Bank">{v.bankName}</Row>
                <Row label="Account holder">{v.bankAccountName}</Row>
                <Row label="Account number">{v.bankAccountNumber}</Row>
                <Row label="Mobile banking">{v.mobileBankingType ? `${v.mobileBankingType === "BKASH" ? "bKash" : "Nagad"} ${v.mobileBankingNumber ?? ""}` : ""}</Row>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verification document</CardTitle>
              <CardDescription>Private. The link below works only for a short time on your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3">
                <Row label="Type">{v.documentType === "NID" ? "National ID (NID)" : "Trade license"}</Row>
                <Row label="Number">{v.documentNumber}</Row>
                <Row label="Picture">
                  {documentLink ? (
                    <a href={documentLink} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                      Open the picture
                    </a>
                  ) : null}
                </Row>
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="grid h-fit gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Decision</CardTitle>
            </CardHeader>
            <CardContent>
              <VendorReviewPanel vendorId={v.id} status={v.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Commission</CardTitle>
            </CardHeader>
            <CardContent>
              <VendorCommissionForm vendorId={v.id} rate={v.commissionRate} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
