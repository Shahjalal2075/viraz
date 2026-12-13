import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { getSettings } from "@/lib/data/settings";
import { GeneralSettingsForm } from "@/components/admin/general-settings-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireRole(...ADMIN_ROLES);
  const settings = await getSettings();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Platform rules. Changes apply immediately.</p>
      </div>
      <Card>
        <CardContent>
          <GeneralSettingsForm settings={settings} />
        </CardContent>
      </Card>
    </div>
  );
}
