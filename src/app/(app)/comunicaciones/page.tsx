import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { CommunicationFields } from "@/components/forms/CommunicationFields";
import { addCommunicationAction } from "@/actions/communications";
import { COMMUNICATION_TYPE_META } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils/format";
import type { CommunicationType } from "@/types/domain";

export const dynamic = "force-dynamic";

const TYPES: { key: CommunicationType | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "llamada", label: "Llamadas" },
  { key: "correo", label: "Correos" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "nota_interna", label: "Notas" },
];

export default async function ComunicacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { profile } = await requireProfile();
  const { type } = await searchParams;
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);

  let q = supabase
    .from("communications")
    .select("*, clients(id,full_name), responsible:profiles!communications_responsible_id_fkey(full_name)")
    .order("occurred_at", { ascending: false })
    .limit(150);
  if (type && type !== "todas") q = q.eq("type", type as CommunicationType);

  const [{ data: comms }, { data: clients }] = await Promise.all([
    q,
    supabase.from("clients").select("id,full_name").order("full_name"),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Trazabilidad"
        title="Comunicaciones"
        description="Registro de llamadas, correos, WhatsApp y notas. Listo para integrar WhatsApp/correo en fase 2."
        actions={
          canWrite ? (
            <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Registrar</>} title="Registrar comunicación" action={addCommunicationAction} submitLabel="Registrar">
              <CommunicationFields path="/comunicaciones" clients={clients ?? []} />
            </ModalForm>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <Link key={t.key} href={t.key === "todas" ? "/comunicaciones" : `/comunicaciones?type=${t.key}`} className={`badge ${(!type && t.key === "todas") || type === t.key ? "badge-green" : "badge-dark"}`}>
            {t.label}
          </Link>
        ))}
      </div>

      {!comms || comms.length === 0 ? (
        <EmptyState title="Sin comunicaciones" description="No hay registros con este filtro." />
      ) : (
        <Card>
          <CardBody className="space-y-3">
            {comms.map((m) => (
              <div key={m.id} className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-light pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm text-brand-ink">{m.summary}</p>
                  <p className="mt-1 text-xs text-brand-text">
                    {(m.clients as { id: string; full_name: string } | null) ? (
                      <Link href={`/clientes/${(m.clients as { id: string }).id}`} className="font-bold text-brand-greenDark hover:underline">
                        {(m.clients as { full_name: string }).full_name}
                      </Link>
                    ) : "—"}
                    {" · "}
                    {(m.responsible as { full_name: string } | null)?.full_name ?? "—"}
                    {m.next_action ? ` · Próx: ${m.next_action}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge tone="blue">{COMMUNICATION_TYPE_META[m.type as CommunicationType].label}</Badge>
                  <span className="text-[11px] text-brand-text">{formatDateTime(m.occurred_at)}</span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
