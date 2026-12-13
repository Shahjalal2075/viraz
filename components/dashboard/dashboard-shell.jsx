import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { ROLE_LABELS } from "@/lib/auth/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NavLinks } from "@/components/dashboard/nav-links";
import { NotificationBell } from "@/components/notifications/notification-bell";

// Same shell for every role. Mobile: nav is a scrolling bar under the header
// (works on a phone browser for the delivery man). Desktop: left sidebar.
export function DashboardShell({ user, nav, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="Viraz home" className="shrink-0">
            <Image src="/logo.svg" alt="Viraz" width={96} height={27} priority />
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {ROLE_LABELS[user.role]}
            </Badge>
            <span className="hidden max-w-40 truncate text-sm font-medium sm:block">{user.name}</span>
            <NotificationBell />
            <form action={logoutAction}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut />
                <span className="hidden sm:inline">Log out</span>
              </Button>
            </form>
          </div>
        </div>
        <div className="border-t px-4 py-2 md:hidden">
          <NavLinks items={nav} />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <NavLinks items={nav} />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
