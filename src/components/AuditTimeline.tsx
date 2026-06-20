import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime } from "@/lib/utils/format";
import type { AuditLog } from "@/types/domain";

const ACTION_LABEL: Record<string, { label: string; tone: "green" | "yellow" | "red" | "blue" }> = {
  INSERT: { label: "creó", tone: "green" },
  UPDATE: { label: "actualizó", tone: "yellow" },
  DELETE: { label: "eliminó", tone: "red" },
};

const TABLE_LABEL: Record<string, string> = {
  clients: "cliente",
  credit_cases: "caso",
  pre_analyses: "preanálisis",
  risk_profiles: "perfilamiento",
  offers: "oferta",
  debts_to_purchase: "obligación",
  balance_certificates: "certificado",
  documents: "documento",
  payments: "pago",
  paz_y_salvos: "paz y salvo",
  libranzas: "libranza",
  disbursements: "desembolso",
  tasks: "tarea",
  follow_ups: "seguimiento",
};

export function AuditTimeline({
  rows,
  actors,
}: {
  rows: Pick<AuditLog, "id" | "action" | "table_name" | "created_at" | "actor_id">[];
  actors: Map<string, string>;
}) {
  if (rows.length === 0)
    return <EmptyState description="Sin registros de auditoría." />;

  return (
    <ol className="space-y-3">
      {rows.map((r) => {
        const a = ACTION_LABEL[r.action] ?? { label: r.action, tone: "blue" as const };
        return (
          <li key={r.id} className="flex items-start gap-3">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-green/60" />
            <div className="text-sm">
              <p className="text-brand-ink">
                <span className="font-bold text-brand-dark">
                  {(r.actor_id && actors.get(r.actor_id)) || "Sistema"}
                </span>{" "}
                <Badge tone={a.tone}>{a.label}</Badge>{" "}
                {TABLE_LABEL[r.table_name] ?? r.table_name}
              </p>
              <p className="text-xs text-brand-text">{formatDateTime(r.created_at)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
