import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, isAnalyst } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { InfoGrid } from "@/components/ui/InfoGrid";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { OfferStatusBadge } from "@/components/StatusBadge";
import { PreAnalysisFields, RiskProfileFields, OfferFields } from "@/components/forms/ProcessFields";
import { savePreAnalysisAction, saveRiskProfileAction } from "@/actions/preanalysis";
import { saveOfferAction, setOfferStatusForm } from "@/actions/offers";
import { formatCOP, formatDate, formatPercent } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AnalisisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const canWrite = isAnalyst(profile.role);

  const [{ data: pre }, { data: risks }, { data: offers }, { data: entities }] = await Promise.all([
    supabase.from("pre_analyses").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("risk_profiles").select("*, financial_entities(name)").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("offers").select("*, financial_entities(name)").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("financial_entities").select("id,name").eq("active", true).order("name"),
  ]);

  const setStatus = setOfferStatusForm;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Preanálisis financiero"
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nuevo</>} triggerVariant="ghost" triggerSize="sm" title="Registrar preanálisis" wide action={savePreAnalysisAction} submitLabel="Guardar preanálisis">
                <PreAnalysisFields caseId={id} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-3">
          {!pre || pre.length === 0 ? (
            <EmptyState description="Aún no hay preanálisis." />
          ) : (
            pre.map((p) => (
              <div key={p.id} className="rounded-brand-sm border border-brand-light p-4">
                <InfoGrid
                  items={[
                    { label: "Ingresos", value: formatCOP(p.income) },
                    { label: "Descuentos", value: formatCOP(p.payroll_deductions) },
                    { label: "Capacidad", value: <span className="text-brand-greenDark">{formatCOP(p.debt_capacity)}</span> },
                    { label: "Mora", value: p.mora_type ?? "—" },
                    { label: "Embargo", value: p.has_embargo ? "Sí" : "No" },
                    { label: "Riesgo", value: p.preliminary_risk ?? "—" },
                    { label: "Posibilidad", value: <Badge tone={p.possibility === "viable" ? "green" : p.possibility === "no_viable" ? "red" : "yellow"}>{p.possibility ?? "—"}</Badge> },
                    { label: "Fecha", value: formatDate(p.created_at) },
                  ]}
                />
                {p.recommendation ? <p className="mt-3 text-sm text-brand-ink"><strong>Recomendación:</strong> {p.recommendation}</p> : null}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Perfilamiento (centrales de riesgo)"
          subtitle="Registro manual; estructura lista para integración futura."
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nuevo</>} triggerVariant="ghost" triggerSize="sm" title="Registrar perfilamiento" action={saveRiskProfileAction} submitLabel="Guardar">
                <RiskProfileFields caseId={id} entities={entities ?? []} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-3">
          {!risks || risks.length === 0 ? (
            <EmptyState description="Sin perfilamientos." />
          ) : (
            risks.map((r) => (
              <div key={r.id} className="rounded-brand-sm border border-brand-light p-4">
                <InfoGrid
                  cols={4}
                  items={[
                    { label: "Entidad", value: (r.financial_entities as { name: string } | null)?.name ?? "—" },
                    { label: "Resultado", value: r.result ?? "—" },
                    { label: "Puntaje / categoría", value: `${r.score ?? "—"} ${r.risk_category ? `(${r.risk_category})` : ""}` },
                    { label: "Consulta", value: formatDate(r.consulted_at) },
                  ]}
                />
                {r.restrictions ? <p className="mt-2 text-sm text-brand-ink"><strong>Restricciones:</strong> {r.restrictions}</p> : null}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Ofertas"
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nueva oferta</>} triggerVariant="ghost" triggerSize="sm" title="Crear oferta" wide action={saveOfferAction} submitLabel="Guardar oferta">
                <OfferFields caseId={id} entities={entities ?? []} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-3">
          {!offers || offers.length === 0 ? (
            <EmptyState description="Sin ofertas." />
          ) : (
            offers.map((o) => (
              <div key={o.id} className="rounded-brand-sm border border-brand-light p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-bold text-brand-dark">{(o.financial_entities as { name: string } | null)?.name ?? "Oferta"}</span>
                  <OfferStatusBadge status={o.status} />
                </div>
                <InfoGrid
                  cols={4}
                  items={[
                    { label: "Aprobado", value: formatCOP(o.approved_amount) },
                    { label: "Tasa", value: o.monthly_rate ? formatPercent(o.monthly_rate) : "—" },
                    { label: "Plazo", value: o.term_months ? `${o.term_months} meses` : "—" },
                    { label: "Cuota", value: formatCOP(o.monthly_payment) },
                    { label: "Compra cartera", value: formatCOP(o.cartera_purchase_value) },
                    { label: "Remanente", value: <span className="text-brand-greenDark">{formatCOP(o.estimated_remnant)}</span> },
                  ]}
                />
                {canWrite ? (
                  <form className="mt-3 flex flex-wrap gap-2" action={setStatus}>
                    <input type="hidden" name="offer_id" value={o.id} />
                    <input type="hidden" name="case_id" value={id} />
                    <button name="status" value="enviada" className="btn btn-secondary btn-sm">Marcar enviada</button>
                    <button name="status" value="aceptada" className="btn btn-primary btn-sm">Aceptada</button>
                    <button name="status" value="rechazada" className="btn btn-ghost btn-sm">Rechazada</button>
                  </form>
                ) : null}
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}
