import { Field, Input, Select, Textarea } from "@/components/ui/Field";

export function CommunicationFields({
  clientId,
  caseId,
  path,
  clients,
}: {
  clientId?: string | null;
  caseId?: string | null;
  path: string;
  clients?: { id: string; full_name: string }[];
}) {
  return (
    <>
      {clients && !clientId ? (
        <Field label="Cliente" htmlFor="client_id">
          <Select id="client_id" name="client_id" required defaultValue="">
            <option value="" disabled>
              Selecciona un cliente…
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <input type="hidden" name="client_id" value={clientId ?? ""} />
      )}
      <input type="hidden" name="case_id" value={caseId ?? ""} />
      <input type="hidden" name="path" value={path} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tipo" htmlFor="type">
          <Select id="type" name="type" defaultValue="llamada">
            <option value="llamada">Llamada</option>
            <option value="correo">Correo</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="nota_interna">Nota interna</option>
          </Select>
        </Field>
        <Field label="Dirección" htmlFor="direction">
          <Select id="direction" name="direction" defaultValue="saliente">
            <option value="saliente">Saliente</option>
            <option value="entrante">Entrante</option>
          </Select>
        </Field>
      </div>
      <Field label="Resumen" htmlFor="summary">
        <Textarea id="summary" name="summary" required placeholder="¿Qué se conversó?" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Próxima acción" htmlFor="next_action">
          <Input id="next_action" name="next_action" placeholder="Llamar para confirmar" />
        </Field>
        <Field label="Fecha próxima acción" htmlFor="next_action_date">
          <Input id="next_action_date" name="next_action_date" type="date" />
        </Field>
      </div>
    </>
  );
}

export function NoteFields({
  entityType,
  entityId,
  path,
}: {
  entityType: string;
  entityId: string;
  path: string;
}) {
  return (
    <>
      <input type="hidden" name="entity_type" value={entityType} />
      <input type="hidden" name="entity_id" value={entityId} />
      <input type="hidden" name="path" value={path} />
      <Field label="Observación" htmlFor="body">
        <Textarea id="body" name="body" required placeholder="Escribe una nota interna…" />
      </Field>
    </>
  );
}
