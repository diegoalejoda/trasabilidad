import { Field, Input, Select, Textarea } from "@/components/ui/Field";

export function TaskFields({
  people,
  clientId,
  caseId,
  path,
}: {
  people: { id: string; full_name: string }[];
  clientId?: string;
  caseId?: string;
  path: string;
}) {
  return (
    <>
      <input type="hidden" name="path" value={path} />
      {clientId ? <input type="hidden" name="client_id" value={clientId} /> : null}
      {caseId ? <input type="hidden" name="case_id" value={caseId} /> : null}
      <Field label="Título" htmlFor="title">
        <Input id="title" name="title" required placeholder="¿Qué hay que hacer?" />
      </Field>
      <Field label="Descripción" htmlFor="description">
        <Textarea id="description" name="description" />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Responsable" htmlFor="assigned_to">
          <Select id="assigned_to" name="assigned_to" defaultValue="">
            <option value="">Yo</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>{p.full_name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Prioridad" htmlFor="priority">
          <Select id="priority" name="priority" defaultValue="media">
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </Select>
        </Field>
        <Field label="Fecha límite" htmlFor="due_date">
          <Input id="due_date" name="due_date" type="date" />
        </Field>
      </div>
    </>
  );
}
