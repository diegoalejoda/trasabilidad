"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

export function Tabs({
  items,
}: {
  items: { href: string; label: string; exact?: boolean }[];
}) {
  const pathname = usePathname();
  return (
    <div className="mb-6 flex flex-wrap gap-1 border-b border-brand-light">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative -mb-px border-b-2 px-4 py-2.5 text-sm font-bold transition-colors",
              active
                ? "border-brand-green text-brand-green"
                : "border-transparent text-brand-text hover:text-brand-dark",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
