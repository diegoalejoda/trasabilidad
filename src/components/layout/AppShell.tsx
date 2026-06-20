"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Columns3,
  FileText,
  CheckSquare,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  Settings,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SignOutButton } from "./SignOutButton";
import { Avatar } from "@/components/ui/Avatar";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";
import type { UserRole } from "@/types/domain";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Users;
  roles?: UserRole[];
};

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/casos", label: "Casos", icon: FolderKanban },
  { href: "/tablero", label: "Tablero", icon: Columns3 },
  { href: "/documentos", label: "Documentos", icon: FileText },
  { href: "/tareas", label: "Tareas", icon: CheckSquare },
  { href: "/comunicaciones", label: "Comunicaciones", icon: MessageSquare },
  { href: "/reportes", label: "Reportes", icon: BarChart3 },
  { href: "/auditoria", label: "Auditoría", icon: ShieldCheck, roles: ["admin"] },
  { href: "/admin", label: "Administración", icon: Settings, roles: ["admin"] },
];

export function AppShell({
  profile,
  notifCount,
  children,
}: {
  profile: { full_name: string; role: UserRole; email?: string };
  notifCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((i) => !i.roles || i.roles.includes(profile.role));

  return (
    <div className="min-h-screen bg-brand-light/40 lg:flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-brand-light bg-white transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-brand-light px-5">
          <Link href="/dashboard" onClick={() => setOpen(false)}>
            <Logo width={140} />
          </Link>
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5 text-brand-text" />
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-brand-sm px-3 py-2.5 text-sm font-bold transition-colors",
                  active
                    ? "bg-brand-green/12 text-brand-greenDark"
                    : "text-brand-text hover:bg-brand-light hover:text-brand-dark",
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {open ? (
        <div
          className="fixed inset-0 z-30 bg-brand-dark/30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      ) : null}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-brand-light bg-white/95 px-4 backdrop-blur md:px-8">
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
          >
            <Menu className="h-6 w-6 text-brand-dark" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/tareas"
              className="relative rounded-full p-2 text-brand-text hover:bg-brand-light"
              aria-label="Notificaciones"
            >
              <Bell className="h-5 w-5" />
              {notifCount > 0 ? (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-green px-1 text-[10px] font-bold text-white">
                  {notifCount}
                </span>
              ) : null}
            </Link>
            <div className="hidden items-center gap-3 sm:flex">
              <Avatar name={profile.full_name} />
              <div className="leading-tight">
                <p className="text-sm font-bold text-brand-dark">
                  {profile.full_name}
                </p>
                <p className="text-xs text-brand-text">
                  {ROLE_LABELS[profile.role]}
                </p>
              </div>
            </div>
            <SignOutButton />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
