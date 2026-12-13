import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listPendingResetRequests } from "@/lib/auth/service";
import { ResetRequests } from "@/components/admin/reset-requests";

export const metadata = { title: "Password resets" };

export default async function PasswordResetsPage() {
  const user = await requireRole(...ADMIN_ROLES);
  const rows = await listPendingResetRequests(user);

  // plain strings only, so it can go to the client component
  const requests = rows.map((r) => ({
    id: r.id,
    createdAt: r.createdAt.toISOString(),
    user: r.user,
  }));

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Password reset requests</h1>
        <p className="text-sm text-muted-foreground">
          Reset the password, then tell the user the new password (phone or message).
        </p>
      </div>
      <ResetRequests requests={requests} />
    </div>
  );
}
