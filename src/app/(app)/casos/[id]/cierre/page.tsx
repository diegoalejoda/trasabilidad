import { FileSignature, Banknote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { InfoGrid } from "@/components/ui/InfoGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { LibranzaStatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { LibranzaFields, DisbursementFields } from "@/components/forms/ProcessFields";
import { saveLibranzaAction, saveDisbursementAction } from "@/actions/libranza";
import { formatCOP, formatDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CierrePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);

  const [{ data: libranza }, { data: disbursement }, { data: employers }] = await Promise.all([
    supabase.from("libranzas").select("*, employers(name)").eq("case_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("disbursements").select("*").eq("case_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("employers").select("id,name").eq("active", true).order("name"),
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title={<span className="flex items-center gap-2"><FileSignature className="h-4 w-4" /> Libranza y visación</span>}
          action={
            canWrite ? (
              <ModalForm triggerLabel={libranza ? "Editar" : "Registrar"} triggerVariant="ghost" triggerSize="sm" title="Libranza / visación" action={saveLibranzaAction} submitLabel="Guardar">
                <LibranzaFields caseId={id} employers={employers ?? []} libranza={libranza ?? undefined} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody>
          {!libranza ? (
            <EmptyState description="Aún no se ha registrado la libranza." />
          ) : (
            <>
              <div className="mb-3"><LibranzaStatusBadge status={libranza.status} /></div>
              <InfoGrid
                cols={3}
                items={[
                  { label: "Tipo", value: libranza.type },
                  { label: "Plataforma", value: libranza.platform ?? "—" },
                  { label: "Cupo solicitado", value: libranza.cupo_requested ? "Sí" : "No" },
                  { label: "Pagaduría", value: (libranza.employers as { name: string } | null)?.name ?? "—" },
                  { label: "Envío", value: formatDate(libranza.sent_date) },
                  { label: "Visación", value: formatDate(libranza.visacion_date) },
                ]}
              />
            </>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={<span className="flex items-center gap-2"><Banknote className="h-4 w-4" /> Desembolso del remanente</span>}
          action={
            canWrite ? (
              <ModalForm triggerLabel={disbursement ? "Editar" : "Registrar"} triggerVariant="ghost" triggerSize="sm" title="Desembolso" action={saveDisbursementAction} submitLabel="Guardar">
                <DisbursementFields caseId={id} disbursement={disbursement ?? undefined} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody>
          {!disbursement ? (
            <EmptyState description="Aún no se ha registrado el desembolso." />
          ) : (
            <>
              <div className="mb-3">
                <Badge tone={disbursement.status === "realizado" ? "green" : disbursement.status === "en_proceso" ? "blue" : "yellow"}>{disbursement.status}</Badge>
              </div>
              <InfoGrid
                cols={3}
                items={[
                  { label: "Fecha", value: formatDate(disbursement.disbursement_date) },
                  { label: "Remanente", value: <span className="text-brand-greenDark">{formatCOP(disbursement.remnant_amount)}</span> },
                  { label: "Medio", value: disbursement.method ?? "—" },
                ]}
              />
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
