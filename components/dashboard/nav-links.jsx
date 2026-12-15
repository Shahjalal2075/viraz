"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, Home, Image as ImageIcon, KeyRound, Layers, MapPin, Package, Palette, Settings, Store, Tag, Truck, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  home: Home,
  key: KeyRound,
  users: Users,
  settings: Settings,
  map: MapPin,
  truck: Truck,
  wallet: Wallet,
  store: Store,
  package: Package,
  tag: Tag,
  image: ImageIcon,
  layers: Layers,
  badge: BadgeCheck,
  palette: Palette,
};

export function NavLinks({ items }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible" aria-label="Dashboard">
      {items.map((item) => {
        if (item.heading) {
          return (
            <p key={`h-${item.heading}`} className="hidden px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:block">
              {item.heading}
            </p>
          );
        }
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
