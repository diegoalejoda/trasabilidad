import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/constants";
import type { DocumentCategory, FinancialEntity } from "@/types/domain";

type Entity = Pick<FinancialEntity, "id" | "name">;

function CaseId({ caseId }: { caseId: string }) {
  return <input type="hidden" name="case_id" value={caseId} />;
}

export function PreAnalysisFields({ caseId }: { caseId: string }) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ingresos" htmlFor="income">
          <Input id="income" name="income" type="number" min="0" step="1000" />
        </Field>
        <Field label="Descuentos de nómina" htmlFor="payroll_deductions">
          <Input id="payroll_deductions" name="payroll_deductions" type="number" min="0" step="1000" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="% tope (libranza)" htmlFor="capacity_pct" hint="Ley 1527: máx. 50%">
          <Input id="capacity_pct" name="capacity_pct" type="number" min="0" max="100" step="1" defaultValue="50" />
        </Field>
        <Field label="Tipo de mora" htmlFor="mora_type">
          <Select id="mora_type" name="mora_type" defaultValue="">
            <option value="">Sin definir</option>
            <option value="sin_mora">Sin mora</option>
            <option value="mora_leve">Mora leve</option>
            <option value="mora_grave">Mora grave</option>
          </Select>
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm font-bold text-brand-dark">
        <input type="checkbox" name="has_embargo" className="h-4 w-4 accent-brand-green" /> ¿Tiene embargo?
      </label>
      <Field label="Detalle del embargo" htmlFor="embargo_details">
        <Input id="embargo_details" name="embargo_details" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Riesgo preliminar" htmlFor="preliminary_risk">
          <Select id="preliminary_risk" name="preliminary_risk" defaultValue="">
            <option value="">Sin definir</option>
            <option value="bajo">Bajo</option>
            <option value="medio">Medio</option>
            <option value="alto">Alto</option>
          </Select>
        </Field>
        <Field label="Posibilidad de crédito" htmlFor="possibility">
          <Select id="possibility" name="possibility" defaultValue="">
            <option value="">Sin definir</option>
            <option value="viable">Viable</option>
            <option value="condicionado">Condicionado</option>
            <option value="no_viable">No viable</option>
          </Select>
        </Field>
      </div>
      <Field label="Recomendación del analista" htmlFor="recommendation">
        <Textarea id="recommendation" name="recommendation" />
      </Field>
      <Field label="Observaciones" htmlFor="observations">
        <Textarea id="observations" name="observations" />
      </Field>
    </>
  );
}

export function RiskProfileFields({ caseId, entities }: { caseId: string; entities: Entity[] }) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Entidad financiera" htmlFor="financial_entity_id">
          <Select id="financial_entity_id" name="financial_entity_id" defaultValue="">
            <option value="">Sin definir</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Fecha de consulta" htmlFor="consulted_at">
          <Input id="consulted_at" name="consulted_at" type="date" />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Resultado" htmlFor="result">
          <Select id="result" name="result" defaultValue="">
            <option value="">—</option>
            <option value="aprobado">Aprobado</option>
            <option value="negado">Negado</option>
            <option value="condicionado">Condicionado</option>
          </Select>
        </Field>
        <Field label="Puntaje" htmlFor="score">
          <Input id="score" name="score" />
        </Field>
        <Field label="Categoría" htmlFor="risk_category">
          <Input id="risk_category" name="risk_category" placeholder="A / B / C" />
        </Field>
      </div>
      <Field label="Restricciones" htmlFor="restrictions">
        <Input id="restrictions" name="restrictions" />
      </Field>
      <Field label="Observaciones" htmlFor="observations">
        <Textarea id="observations" name="observations" />
      </Field>
    </>
  );
}

export function OfferFields({ caseId, entities }: { caseId: string; entities: Entity[] }) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Entidad financiera" htmlFor="financial_entity_id">
          <Select id="financial_entity_id" name="financial_entity_id" defaultValue="">
            <option value="">Sin definir</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue="borrador">
            <option value="borrador">Borrador</option>
            <option value="enviada">Enviada</option>
            <option value="aceptada">Aceptada</option>
            <option value="rechazada">Rechazada</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Monto solicitado" htmlFor="requested_amount">
          <Input id="requested_amount" name="requested_amount" type="number" min="0" step="100000" />
        </Field>
        <Field label="Monto aprobado" htmlFor="approved_amount">
          <Input id="approved_amount" name="approved_amount" type="number" min="0" step="100000" />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Tasa mensual" htmlFor="monthly_rate" hint="Ej: 0.0135">
          <Input id="monthly_rate" name="monthly_rate" type="number" min="0" step="0.0001" />
        </Field>
        <Field label="Plazo (meses)" htmlFor="term_months">
          <Input id="term_months" name="term_months" type="number" min="1" step="1" />
        </Field>
        <Field label="Compra de cartera" htmlFor="cartera_purchase_value">
          <Input id="cartera_purchase_value" name="cartera_purchase_value" type="number" min="0" step="100000" />
        </Field>
      </div>
      <p className="rounded-brand-sm bg-brand-light/50 p-2.5 text-xs text-brand-text">
        La cuota mensual y el remanente se calculan automáticamente (amortización francesa).
      </p>
      <Field label="Observaciones" htmlFor="observations">
        <Textarea id="observations" name="observations" />
      </Field>
    </>
  );
}

export function DebtFields({ caseId, entities }: { caseId: string; entities: Entity[] }) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Entidad actual" htmlFor="current_entity_id">
          <Select id="current_entity_id" name="current_entity_id" defaultValue="">
            <option value="">Otra…</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Nombre entidad (si «Otra»)" htmlFor="current_entity_name">
          <Input id="current_entity_name" name="current_entity_name" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="N° de obligación" htmlFor="obligation_number">
          <Input id="obligation_number" name="obligation_number" />
        </Field>
        <Field label="Saldo certificado" htmlFor="certified_balance">
          <Input id="certified_balance" name="certified_balance" type="number" min="0" step="1000" />
        </Field>
      </div>
      <Field label="Observaciones" htmlFor="observations">
        <Input id="observations" name="observations" />
      </Field>
    </>
  );
}

export function CertificateFields({
  caseId,
  debts,
  entities,
}: {
  caseId: string;
  debts: { id: string; label: string }[];
  entities: Entity[];
}) {
  return (
    <>
      <CaseId caseId={caseId} />
      <Field label="Obligación" htmlFor="debt_id">
        <Select id="debt_id" name="debt_id" required defaultValue="">
          <option value="" disabled>Selecciona la obligación…</option>
          {debts.map((d) => (
            <option key={d.id} value={d.id}>{d.label}</option>
          ))}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Entidad" htmlFor="financial_entity_id">
          <Select id="financial_entity_id" name="financial_entity_id" defaultValue="">
            <option value="">Sin definir</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Monto certificado" htmlFor="certified_amount">
          <Input id="certified_amount" name="certified_amount" type="number" min="0" step="1000" />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Expedición" htmlFor="issue_date">
          <Input id="issue_date" name="issue_date" type="date" />
        </Field>
        <Field label="Vencimiento" htmlFor="expiry_date">
          <Input id="expiry_date" name="expiry_date" type="date" />
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue="vigente">
            <option value="pendiente">Pendiente</option>
            <option value="vigente">Vigente</option>
            <option value="cargado">Cargado</option>
            <option value="vencido">Vencido</option>
          </Select>
        </Field>
      </div>
    </>
  );
}

export function PaymentFields({
  caseId,
  debts,
}: {
  caseId: string;
  debts: { id: string; label: string }[];
}) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Obligación" htmlFor="debt_id">
          <Select id="debt_id" name="debt_id" defaultValue="">
            <option value="">General</option>
            {debts.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Monto" htmlFor="amount">
          <Input id="amount" name="amount" type="number" min="0" step="1000" />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Fecha" htmlFor="payment_date">
          <Input id="payment_date" name="payment_date" type="date" />
        </Field>
        <Field label="Medio" htmlFor="method">
          <Input id="method" name="method" placeholder="transferencia" />
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue="pagado">
            <option value="pendiente">Pendiente</option>
            <option value="parcial">Parcial</option>
            <option value="pagado">Pagado</option>
          </Select>
        </Field>
      </div>
      <p className="rounded-brand-sm bg-brand-light/50 p-2.5 text-xs text-brand-text">
        Al registrar un pago «pagado» se crea automáticamente la tarea y el paz y salvo pendiente.
      </p>
    </>
  );
}

export function LibranzaFields({
  caseId,
  employers,
  libranza,
}: {
  caseId: string;
  employers: { id: string; name: string }[];
  libranza?: { type: string; platform: string | null; status: string; sent_date: string | null; visacion_date: string | null; employer_id: string | null; cupo_requested: boolean };
}) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tipo" htmlFor="type">
          <Select id="type" name="type" defaultValue={libranza?.type ?? "digital"}>
            <option value="digital">Digital</option>
            <option value="manual">Manual</option>
          </Select>
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue={libranza?.status ?? "pendiente"}>
            <option value="pendiente">Pendiente</option>
            <option value="en_tramite">En trámite</option>
            <option value="enviada">Enviada</option>
            <option value="visada">Visada</option>
            <option value="rechazada">Rechazada</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Plataforma" htmlFor="platform">
          <Input id="platform" name="platform" defaultValue={libranza?.platform ?? ""} />
        </Field>
        <Field label="Entidad pagadora" htmlFor="employer_id">
          <Select id="employer_id" name="employer_id" defaultValue={libranza?.employer_id ?? ""}>
            <option value="">Sin definir</option>
            {employers.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha de envío" htmlFor="sent_date">
          <Input id="sent_date" name="sent_date" type="date" defaultValue={libranza?.sent_date ?? ""} />
        </Field>
        <Field label="Fecha de visación" htmlFor="visacion_date">
          <Input id="visacion_date" name="visacion_date" type="date" defaultValue={libranza?.visacion_date ?? ""} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm font-bold text-brand-dark">
        <input type="checkbox" name="cupo_requested" defaultChecked={libranza?.cupo_requested} className="h-4 w-4 accent-brand-green" /> ¿Se solicitó cupo?
      </label>
      <p className="rounded-brand-sm bg-brand-light/50 p-2.5 text-xs text-brand-text">
        Al marcar la libranza como «visada» se crea automáticamente la tarea de desembolso.
      </p>
    </>
  );
}

export function DisbursementFields({
  caseId,
  disbursement,
}: {
  caseId: string;
  disbursement?: { disbursement_date: string | null; remnant_amount: number | null; method: string | null; status: string };
}) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha de desembolso" htmlFor="disbursement_date">
          <Input id="disbursement_date" name="disbursement_date" type="date" defaultValue={disbursement?.disbursement_date ?? ""} />
        </Field>
        <Field label="Monto del remanente" htmlFor="remnant_amount">
          <Input id="remnant_amount" name="remnant_amount" type="number" min="0" step="1000" defaultValue={disbursement?.remnant_amount ?? ""} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Medio" htmlFor="method">
          <Input id="method" name="method" defaultValue={disbursement?.method ?? ""} placeholder="transferencia" />
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue={disbursement?.status ?? "pendiente"}>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En proceso</option>
            <option value="realizado">Realizado</option>
          </Select>
        </Field>
      </div>
    </>
  );
}

export function DocumentUploadFields({
  caseId,
  clientId,
  path,
  withFile = true,
}: {
  caseId?: string;
  clientId?: string;
  path: string;
  withFile?: boolean;
}) {
  return (
    <>
      <input type="hidden" name="case_id" value={caseId ?? ""} />
      <input type="hidden" name="client_id" value={clientId ?? ""} />
      <input type="hidden" name="path" value={path} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Categoría" htmlFor="category">
          <Select id="category" name="category" defaultValue="otro">
            {(Object.keys(DOCUMENT_CATEGORY_LABELS) as DocumentCategory[]).map((c) => (
              <option key={c} value={c}>{DOCUMENT_CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Título" htmlFor="title">
          <Input id="title" name="title" placeholder="Cédula, desprendible…" />
        </Field>
      </div>
      {withFile ? (
        <Field label="Archivo" htmlFor="file" hint="PDF, imagen o Word. Máx. 10 MB.">
          <input id="file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" className="input" />
        </Field>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha de vencimiento" htmlFor="expiry_date">
          <Input id="expiry_date" name="expiry_date" type="date" />
        </Field>
        <Field label="Observación" htmlFor="observation">
          <Input id="observation" name="observation" />
        </Field>
      </div>
    </>
  );
}

export function PazFields({
  caseId,
  debts,
  entities,
}: {
  caseId: string;
  debts: { id: string; label: string }[];
  entities: Entity[];
}) {
  return (
    <>
      <CaseId caseId={caseId} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Obligación" htmlFor="debt_id">
          <Select id="debt_id" name="debt_id" defaultValue="">
            <option value="">General</option>
            {debts.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Entidad" htmlFor="financial_entity_id">
          <Select id="financial_entity_id" name="financial_entity_id" defaultValue="">
            <option value="">Sin definir</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Solicitud" htmlFor="request_date">
          <Input id="request_date" name="request_date" type="date" />
        </Field>
        <Field label="Recepción" htmlFor="received_date">
          <Input id="received_date" name="received_date" type="date" />
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select id="status" name="status" defaultValue="pendiente">
            <option value="pendiente">Pendiente</option>
            <option value="solicitado">Solicitado</option>
            <option value="recibido">Recibido</option>
          </Select>
        </Field>
      </div>
    </>
  );
}
