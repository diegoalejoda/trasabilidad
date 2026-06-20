import { cn } from "@/lib/utils/cn";
import type { BadgeTone } from "@/lib/constants";

const TONES: Record<BadgeTone, string> = {
  green: "badge-green",
  yellow: "badge-yellow",
  blue: "badge-blue",
  dark: "badge-dark",
  red: "badge-red",
};

export function Badge({
  tone = "dark",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("badge", TONES[tone], className)}>{children}</span>;
}
