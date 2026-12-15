import { OfferActions } from "@/components/offers/offer-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";

const STATE = {
  running: ["Running", "outline"],
  scheduled: ["Starts later", "secondary"],
  ended: ["Ended", "secondary"],
  off: ["Off", "secondary"],
};

export function OfferList({ offers, basePath, showShop = false }) {
  if (offers.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">No offer yet.</CardContent>
      </Card>
    );
  }
  return (
    <div className="grid gap-3">
      {offers.map((o) => {
        const [label, variant] = STATE[o.state];
        return (
          <Card key={o.id} className="py-4">
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                {o.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.imageUrl} alt="" className="size-14 rounded-md border object-cover" />
                ) : null}
                <div className="grid gap-0.5 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold">{o.title}</span>
                    <Badge variant={variant}>{label}</Badge>
                  </div>
                  <span className="text-muted-foreground">
                    {o.discountType === "PERCENT" ? `${o.discountValue}% off` : `${o.discountValue} Tk off`} · {o.productCount} product(s)
                    {showShop ? ` · ${o.shopName ?? "Viraz offer"}` : ""}
                  </span>
                  {o.startsAt || o.endsAt ? (
                    <span className="text-xs text-muted-foreground">
                      {o.startsAt ? `From ${formatDateTime(o.startsAt)}` : ""} {o.endsAt ? `Until ${formatDateTime(o.endsAt)}` : ""}
                    </span>
                  ) : null}
                </div>
              </div>
              <OfferActions id={o.id} title={o.title} isActive={o.isActive} basePath={basePath} />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
