import type { ReactNode } from "react";

export function InfoGrid({
  items,
  cols = 3,
}: {
  items: { label: string; value: ReactNode }[];
  cols?: 2 | 3 | 4;
}) {
  const colClass =
    cols === 2 ? "sm:grid-cols-2" : cols === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3";
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-4 ${colClass}`}>
      {items.map((it, i) => (
        <div key={i} className="min-w-0">
          <dt className="text-xs uppercase tracking-wide text-brand-text">
            {it.label}
          </dt>
          <dd className="mt-0.5 break-words text-sm font-bold text-brand-dark">
            {it.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
