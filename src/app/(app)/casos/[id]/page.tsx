import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { InfoGrid } from "@/components/ui/InfoGrid";
import { Badge } from "@/components/ui/Badge";
import { ModalForm } from "@/components/ui/ModalForm";
import { CaseFormFields } from "@/components/forms/CaseFormFields";
import { OfferStatusBadge } from "@/components/StatusBadge";
import { updateCaseAction } from "@/actions/cases";
import { formatCOP, formatDate } from "@/lib/utils/format";
import { CASE_STATUS_ORDER, CASE_STATUS_META } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CaseResumenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();

  const { data: c } = await supabase
    .from("credit_cases")
    .select(
      "*, clients(full_name), financial_entities(name), advisor:profiles!credit_cases_assigned_advisor_fkey(full_name), analyst:profiles!credit_cases_assigned_analyst_fkey(full_name)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!c) notFound();

  const [{ data: preanalysis }, { data: offers }, { data: advisors }, { data: analysts }, { data: entities }] =
    await Promise.all([
      supabase.from("pre_analyses").select("debt_capacity,preliminary_risk,possibility,recommendation").eq("case_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("offers").select("id,approved_amount,monthly_payment,status,financial_entities(name)").eq("case_id", id).order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "coordinator", "advisor"]).order("full_name"),
      supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "analyst"]).order("full_name"),
      supabase.from("financial_entities").select("id,name").eq("active", true).order("name"),
    ]);

  const currentIdx = CASE_STATUS_ORDER.indexOf(c.status);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader
            title="Datos del caso"
            action={
              canCreate(profile.role) ? (
                <ModalForm triggerLabel={<><Pencil className="h-4 w-4" /> Editar</>} triggerVariant="ghost" triggerSize="sm" title="Editar caso" action={updateCaseAction} submitLabel="Guardar">
                  <CaseFormFields fixedClientId={c.client_id} advisors={advisors ?? []} analysts={analysts ?? []} entities={entities ?? []} creditCase={c} />
                </ModalForm>
              ) : undefined
            }
          />
          <CardBody>
            <InfoGrid
              items={[
                { label: "Cliente", value: (c.clients as { full_name: string } | null)?.full_name ?? "—" },
                { label: "Monto solicitado", value: formatCOP(c.requested_amount) },
                { label: "Propósito", value: c.purpose ?? "—" },
                { label: "Entidad recomendada", value: (c.financial_entities as { name: string } | null)?.name ?? "—" },
                { label: "Asesor", value: (c.advisor as { full_name: string } | null)?.full_name ?? "—" },
                { label: "Analista", value: (c.analyst as { full_name: string } | null)?.full_name ?? "—" },
                { label: "Creado", value: formatDate(c.created_at) },
                { label: "Actualizado", value: formatDate(c.updated_at) },
              ]}
            />
            {c.status === "no_viable" && c.rejection_reason ? (
              <div className="mt-4 rounded-brand-sm bg-[#FDEBEC] p-3 text-sm text-[#9F2F2D]">
                <strong>Motivo no viable:</strong> {c.rejection_reason}
              </div>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Ofertas" subtitle={`${offers?.length ?? 0} oferta(s)`} />
          <CardBody className="space-y-2">
            {!offers || offers.length === 0 ? (
              <p className="py-3 text-center text-sm text-brand-text">Sin ofertas. Agrégalas en «Análisis y oferta».</p>
            ) : (
              offers.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 rounded-brand-sm border border-brand-light p-3">
                  <div>
                    <p className="font-bold text-brand-dark">{formatCOP(o.approved_amount)}</p>
                    <p className="text-xs text-brand-text">
                      {(o.financial_entities as { name: string } | null)?.name ?? "—"} · cuota {formatCOP(o.monthly_payment)}
                    </p>
                  </div>
                  <OfferStatusBadge status={o.status} />
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader title="Progreso del proceso" />
          <CardBody>
            <ol className="space-y-1.5">
              {CASE_STATUS_ORDER.slice(0, 15).map((s, i) => {
                const done = i < currentIdx;
                const active = i === currentIdx;
                return (
                  <li key={s} className="flex items-center gap-2 text-sm">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        active ? "bg-brand-green ring-4 ring-brand-green/20" : done ? "bg-brand-green/60" : "bg-brand-light"
                      }`}
                    />
                    <span className={active ? "font-bold text-brand-dark" : done ? "text-brand-text" : "text-brand-text/60"}>
                      {CASE_STATUS_META[s].label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Preanálisis" />
          <CardBody>
            {preanalysis ? (
              <InfoGrid
                cols={2}
                items={[
                  { label: "Capacidad", value: formatCOP(preanalysis.debt_capacity) },
                  { label: "Riesgo", value: preanalysis.preliminary_risk ?? "—" },
                  { label: "Posibilidad", value: <Badge tone={preanalysis.possibility === "viable" ? "green" : preanalysis.possibility === "no_viable" ? "red" : "yellow"}>{preanalysis.possibility ?? "—"}</Badge> },
                ]}
              />
            ) : (
              <p className="py-3 text-center text-sm text-brand-text">Sin preanálisis aún.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
