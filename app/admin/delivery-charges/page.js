import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listChargeRules } from "@/lib/data/delivery-charge";
import { listLocations } from "@/lib/data/location-admin";
import { getSettings } from "@/lib/data/settings";
import { ChargeRuleForm } from "@/components/admin/charge-rule-form";
import { ChargeRuleRow } from "@/components/admin/charge-rule-row";
import { DeliveryDefaultsForm } from "@/components/admin/delivery-defaults-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Delivery charges" };

export default async function DeliveryChargesPage() {
  await requireRole(...ADMIN_ROLES);
  const [settings, rules, allDivisions] = await Promise.all([
    getSettings(),
    listChargeRules(),
    listLocations("division"),
  ]);
  const divisions = allDivisions.filter((d) => d.isActive).map((d) => ({ id: d.id, name: d.name }));

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Delivery charges</h1>
        <p className="text-sm text-muted-foreground">
          Each vendor&apos;s part of an order gets its own delivery charge. The charge comes from where the
          customer is. The most specific place wins: area, then thana, then district, then division, then the default.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Default and weight charge</CardTitle>
        </CardHeader>
        <CardContent>
          <DeliveryDefaultsForm settings={settings} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Charge for a place</CardTitle>
          <CardDescription>Set a different charge for a division, district, thana or area.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChargeRuleForm divisions={divisions} />
        </CardContent>
      </Card>

      <Card className="py-0">
        <CardContent className="overflow-x-auto p-0">
          {rules.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No place-wise charge yet. The default charge is used everywhere.
            </p>
          ) : (
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Place</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Charge</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <ChargeRuleRow key={rule.id} rule={rule} />
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
