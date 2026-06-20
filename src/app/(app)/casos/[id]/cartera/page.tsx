import { Plus, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { CertStatusBadge } from "@/components/StatusBadge";
import { DebtFields, CertificateFields, PaymentFields, PazFields } from "@/components/forms/ProcessFields";
import { addDebtAction, addCertificateAction, addPaymentAction, addPazAction, setPazStatusForm } from "@/actions/cartera";
import { formatCOP, formatDate, daysUntil } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CarteraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);

  const [{ data: debts }, { data: certs }, { data: payments }, { data: paz }, { data: entities }] = await Promise.all([
    supabase.from("debts_to_purchase").select("*, financial_entities(name)").eq("case_id", id).order("created_at"),
    supabase.from("balance_certificates").select("*").eq("case_id", id).order("expiry_date"),
    supabase.from("payments").select("*").eq("case_id", id).order("payment_date", { ascending: false }),
    supabase.from("paz_y_salvos").select("*").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("financial_entities").select("id,name").eq("active", true).order("name"),
  ]);

  const debtOptions = (debts ?? []).map((d) => ({
    id: d.id,
    label: `${(d.financial_entities as { name: string } | null)?.name ?? d.current_entity_name ?? "Obligación"} · ${d.obligation_number ?? ""} · ${formatCOP(d.certified_balance)}`,
  }));
  const certByDebt = new Map<string, typeof certs>();
  (certs ?? []).forEach((c) => {
    const arr = certByDebt.get(c.debt_id) ?? [];
    arr.push(c);
    certByDebt.set(c.debt_id, arr as never);
  });
  const setPaz = setPazStatusForm;

  return (
    <div className="space-y-6">
      <div className="rounded-brand-sm border border-brand-yellow/40 bg-brand-yellow/10 p-3 text-sm text-[#956400]">
        <AlertTriangle className="mr-1 inline h-4 w-4" />
        No se puede avanzar a «Pago de cartera en trámite» si falta algún certificado o está vencido (validación en base de datos).
      </div>

      <Card>
        <CardHeader
          title="Obligaciones a comprar"
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Obligación</>} triggerVariant="ghost" triggerSize="sm" title="Agregar obligación" action={addDebtAction} submitLabel="Agregar">
                <DebtFields caseId={id} entities={entities ?? []} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-3">
          {!debts || debts.length === 0 ? (
            <EmptyState description="Sin obligaciones registradas." />
          ) : (
            debts.map((d) => {
              const dcerts = (certByDebt.get(d.id) ?? []) as NonNullable<typeof certs>;
              return (
                <div key={d.id} className="rounded-brand-sm border border-brand-light p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-brand-dark">
                        {(d.financial_entities as { name: string } | null)?.name ?? d.current_entity_name ?? "Obligación"}
                      </p>
                      <p className="text-xs text-brand-text">
                        N° {d.obligation_number ?? "—"} · Saldo {formatCOP(d.certified_balance)}
                      </p>
                    </div>
                    <Badge tone={d.payment_status === "pagado" ? "green" : d.payment_status === "en_tramite" ? "blue" : "yellow"}>{d.payment_status}</Badge>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {dcerts.length === 0 ? (
                      <p className="text-xs text-[#9F2F2D]">Sin certificado de saldo.</p>
                    ) : (
                      dcerts.map((c) => {
                        const days = daysUntil(c.expiry_date);
                        return (
                          <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-brand-text">
                              Certificado {formatCOP(c.certified_amount)} · vence {formatDate(c.expiry_date)}
                              {days !== null ? <span className={days < 0 ? "text-[#9F2F2D]" : days <= 15 ? "text-[#956400]" : "text-brand-text"}> ({days} días)</span> : null}
                            </span>
                            <CertStatusBadge status={c.status} />
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })
          )}
          {canWrite && debtOptions.length > 0 ? (
            <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Cargar certificado</>} triggerVariant="secondary" triggerSize="sm" title="Registrar certificado de saldo" action={addCertificateAction} submitLabel="Guardar certificado">
              <CertificateFields caseId={id} debts={debtOptions} entities={entities ?? []} />
            </ModalForm>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Pagos de cartera"
          action={
            canWrite && debtOptions.length >= 0 ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Pago</>} triggerVariant="ghost" triggerSize="sm" title="Registrar pago de cartera" action={addPaymentAction} submitLabel="Registrar pago">
                <PaymentFields caseId={id} debts={debtOptions} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody>
          {!payments || payments.length === 0 ? (
            <EmptyState description="Sin pagos." />
          ) : (
            <Table>
              <THead><tr><Th>Fecha</Th><Th>Monto</Th><Th>Medio</Th><Th>Estado</Th></tr></THead>
              <tbody>
                {payments.map((p) => (
                  <Tr key={p.id}>
                    <Td>{formatDate(p.payment_date)}</Td>
                    <Td>{formatCOP(p.amount)}</Td>
                    <Td className="text-brand-text">{p.method ?? "—"}</Td>
                    <Td><Badge tone={p.status === "pagado" ? "green" : "yellow"}>{p.status}</Badge></Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Paz y salvos"
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Paz y salvo</>} triggerVariant="ghost" triggerSize="sm" title="Registrar paz y salvo" action={addPazAction} submitLabel="Guardar">
                <PazFields caseId={id} debts={debtOptions} entities={entities ?? []} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-2">
          {!paz || paz.length === 0 ? (
            <EmptyState description="Sin paz y salvos." />
          ) : (
            paz.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-brand-sm border border-brand-light p-3">
                <div className="text-sm">
                  <p className="font-bold text-brand-dark">Solicitud: {formatDate(p.request_date)}</p>
                  <p className="text-xs text-brand-text">Recepción: {formatDate(p.received_date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={p.status === "recibido" ? "green" : p.status === "solicitado" ? "blue" : "yellow"}>{p.status}</Badge>
                  {canWrite && p.status !== "recibido" ? (
                    <form action={setPaz}>
                      <input type="hidden" name="paz_id" value={p.id} />
                      <input type="hidden" name="case_id" value={id} />
                      <button name="status" value="recibido" className="btn btn-ghost btn-sm">Marcar recibido</button>
                    </form>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}
