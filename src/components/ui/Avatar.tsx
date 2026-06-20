import { cn } from "@/lib/utils/cn";
import { initials } from "@/lib/utils/format";

export function Avatar({
  name,
  className,
}: {
  name: string | null | undefined;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-green to-brand-blueGrayDark text-xs font-bold text-white",
        className,
      )}
      title={name ?? undefined}
    >
      {initials(name)}
    </span>
  );
}
