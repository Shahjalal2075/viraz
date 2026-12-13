import { ROLES, ROLE_LABELS } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { listAdmins } from "@/lib/auth/service";
import { setAdminStatusAction } from "@/app/actions/admin";
import { formatDateTime } from "@/lib/format";
import { CreateAdminForm } from "@/components/admin/create-admin-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Admins" };

export default async function AdminsPage() {
  // Only the Super Admin may open this page
  await requireRole(ROLES.SUPER_ADMIN);
  const admins = await listAdmins();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Admins</h1>
        <p className="text-sm text-muted-foreground">Only the Super Admin can add or deactivate admins.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add a new admin</CardTitle>
          <CardDescription>The admin can log in with the number, email or username.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateAdminForm />
        </CardContent>
      </Card>

      <Card className="py-0">
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3">
                    <div className="font-medium">{a.name}</div>
                    <div className="text-xs text-muted-foreground">@{a.username}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <div>{a.phone}</div>
                    <div className="text-xs">{a.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={a.role === ROLES.SUPER_ADMIN ? "default" : "secondary"}>{ROLE_LABELS[a.role]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={a.status === "ACTIVE" ? "outline" : "destructive"}>{a.status === "ACTIVE" ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDateTime(a.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    {a.role === ROLES.ADMIN ? (
                      <form action={setAdminStatusAction}>
                        <input type="hidden" name="adminId" value={a.id} />
                        <input type="hidden" name="status" value={a.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"} />
                        <Button type="submit" variant="outline" size="sm">
                          {a.status === "ACTIVE" ? "Deactivate" : "Activate"}
                        </Button>
                      </form>
                    ) : (
                      <span className="text-xs text-muted-foreground">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
