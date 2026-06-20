import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { LucideIcon } from "lucide-react";

export function Stat({
  label,
  value,
  icon: Icon,
  href,
  tone = "green",
  hint,
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  href?: string;
  tone?: "green" | "yellow" | "blue" | "red";
  hint?: string;
}) {
  const toneClasses = {
    green: "text-brand-green bg-brand-green/10",
    yellow: "text-[#956400] bg-brand-yellow/20",
    blue: "text-[#41617a] bg-brand-blueGray/25",
    red: "text-[#9F2F2D] bg-[#FDEBEC]",
  }[tone];

  const body = (
    <div className="card card-pad flex items-center gap-4 transition-all hover:-translate-y-0.5 hover:shadow-card">
      {Icon ? (
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-brand-sm",
            toneClasses,
          )}
        >
          <Icon className="h-6 w-6" />
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="kpi-number text-2xl leading-none">{value}</p>
        <p className="mt-1 truncate text-sm text-brand-text">{label}</p>
        {hint ? <p className="text-xs text-brand-text/80">{hint}</p> : null}
      </div>
    </div>
  );

  return href ? <Link href={href}>{body}</Link> : body;
}
