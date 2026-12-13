"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, KeyRound, MapPin, Settings, Truck, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  home: Home,
  key: KeyRound,
  users: Users,
  settings: Settings,
  map: MapPin,
  truck: Truck,
  wallet: Wallet,
};

export function NavLinks({ items }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible" aria-label="Dashboard">
      {items.map((item) => {
        const Icon = ICONS[item.icon] ?? Home;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
