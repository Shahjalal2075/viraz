import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { navFor } from "@/lib/nav";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// Wrap a role's pages: checks the role, then draws the dashboard shell.
// The session is read inside <Suspense> (Next.js 16 Cache Components rule).
async function Guarded({ roles, children }) {
  const user = await requireRole(...roles);
  return (
    <DashboardShell user={user} nav={navFor(user.role)}>
      {children}
    </DashboardShell>
  );
}

export function RoleLayout({ roles, children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <Guarded roles={roles}>{children}</Guarded>
    </Suspense>
  );
}
