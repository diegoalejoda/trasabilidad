import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import type { CreditCase, FinancialEntity } from "@/types/domain";

type Person = { id: string; full_name: string };

export function CaseFormFields({
  clients,
  fixedClientId,
  advisors,
  analysts,
  entities,
  creditCase,
}: {
  clients?: { id: string; full_name: string }[];
  fixedClientId?: string;
  advisors: Person[];
  analysts: Person[];
  entities: Pick<FinancialEntity, "id" | "name">[];
  creditCase?: CreditCase;
}) {
  return (
    <>
      {creditCase ? <input type="hidden" name="id" value={creditCase.id} /> : null}
      {fixedClientId ? (
        <input type="hidden" name="client_id" value={fixedClientId} />
      ) : (
        <Field label="Cliente" htmlFor="client_id">
          <Select id="client_id" name="client_id" required defaultValue="">
            <option value="" disabled>
              Selecciona un cliente…
            </option>
            {(clients ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Monto solicitado" htmlFor="requested_amount">
          <Input
            id="requested_amount"
            name="requested_amount"
            type="number"
            min="0"
            step="100000"
            defaultValue={creditCase?.requested_amount ?? ""}
          />
        </Field>
        <Field label="Entidad recomendada" htmlFor="recommended_entity_id">
          <Select
            id="recommended_entity_id"
            name="recommended_entity_id"
            defaultValue={creditCase?.recommended_entity_id ?? ""}
          >
            <option value="">Sin definir</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Propósito / destino" htmlFor="purpose">
        <Input
          id="purpose"
          name="purpose"
          defaultValue={creditCase?.purpose ?? ""}
          placeholder="Libre inversión, compra de cartera…"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Asesor comercial" htmlFor="assigned_advisor">
          <Select
            id="assigned_advisor"
            name="assigned_advisor"
            defaultValue={creditCase?.assigned_advisor ?? ""}
          >
            <option value="">Yo</option>
            {advisors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Analista" htmlFor="assigned_analyst">
          <Select
            id="assigned_analyst"
            name="assigned_analyst"
            defaultValue={creditCase?.assigned_analyst ?? ""}
          >
            <option value="">Sin asignar</option>
            {analysts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </>
  );
}
