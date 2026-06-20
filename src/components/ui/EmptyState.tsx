import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  title = "Sin registros",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-brand border border-dashed border-brand-blueGray/50 bg-white/60 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-light text-brand-green">
        <Inbox className="h-6 w-6" />
      </div>
      <div>
        <p className="font-bold text-brand-dark">{title}</p>
        {description ? (
          <p className="mt-1 text-sm text-brand-text">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
