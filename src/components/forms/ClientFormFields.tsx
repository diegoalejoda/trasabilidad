import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { EMPLOYMENT_TYPES, ARRIVAL_CHANNELS } from "@/lib/constants";
import type { Client, Employer } from "@/types/domain";

export function ClientFormFields({
  employers,
  advisors,
  client,
}: {
  employers: Pick<Employer, "id" | "name">[];
  advisors: { id: string; full_name: string }[];
  client?: Client;
}) {
  return (
    <>
      {client ? <input type="hidden" name="id" value={client.id} /> : null}
      <Field label="Nombre completo" htmlFor="full_name">
        <Input
          id="full_name"
          name="full_name"
          required
          defaultValue={client?.full_name ?? ""}
          placeholder="Ej: Martha Janeth Villamizar"
        />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Tipo doc." htmlFor="document_type" className="col-span-1">
          <Select id="document_type" name="document_type" defaultValue={client?.document_type ?? "CC"}>
            <option value="CC">CC</option>
            <option value="CE">CE</option>
            <option value="TI">TI</option>
            <option value="PA">PA</option>
          </Select>
        </Field>
        <Field label="Número de documento" htmlFor="document_number" className="col-span-2">
          <Input
            id="document_number"
            name="document_number"
            required
            defaultValue={client?.document_number ?? ""}
            placeholder="60345678"
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Teléfono / WhatsApp" htmlFor="phone">
          <Input id="phone" name="phone" defaultValue={client?.phone ?? ""} placeholder="3001234567" />
        </Field>
        <Field label="Correo" htmlFor="email">
          <Input id="email" name="email" type="email" defaultValue={client?.email ?? ""} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Entidad pagadora" htmlFor="employer_id">
          <Select id="employer_id" name="employer_id" defaultValue={client?.employer_id ?? ""}>
            <option value="">Sin asignar</option>
            {employers.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo de vinculación" htmlFor="employment_type">
          <Select id="employment_type" name="employment_type" defaultValue={client?.employment_type ?? ""}>
            <option value="">Sin definir</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replace("_", " ")}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ingresos (mensual)" htmlFor="income">
          <Input id="income" name="income" type="number" min="0" step="1000" defaultValue={client?.income ?? ""} />
        </Field>
        <Field label="Descuentos actuales" htmlFor="current_deductions">
          <Input
            id="current_deductions"
            name="current_deductions"
            type="number"
            min="0"
            step="1000"
            defaultValue={client?.current_deductions ?? ""}
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Canal de llegada" htmlFor="arrival_channel">
          <Select id="arrival_channel" name="arrival_channel" defaultValue={client?.arrival_channel ?? ""}>
            <option value="">Sin definir</option>
            {ARRIVAL_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Responsable comercial" htmlFor="assigned_to">
          <Select id="assigned_to" name="assigned_to" defaultValue={client?.assigned_to ?? ""}>
            <option value="">Yo</option>
            {advisors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Observaciones" htmlFor="notes">
        <Textarea id="notes" name="notes" defaultValue={client?.notes ?? ""} />
      </Field>
    </>
  );
}
