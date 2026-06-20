import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { TaskStatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { TaskFields } from "@/components/forms/TaskFields";
import { CommunicationFields, NoteFields } from "@/components/forms/CommunicationFields";
import { createTaskAction, setTaskStatusForm } from "@/actions/tasks";
import { addCommunicationAction } from "@/actions/communications";
import { addNoteAction } from "@/actions/notes";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { COMMUNICATION_TYPE_META } from "@/lib/constants";
import type { CommunicationType } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function ActividadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);
  const path = `/casos/${id}/actividad`;

  const { data: caseRow } = await supabase.from("credit_cases").select("client_id").eq("id", id).maybeSingle();
  const [{ data: tasks }, { data: comms }, { data: notes }, { data: people }] = await Promise.all([
    supabase.from("tasks").select("*, assignee:profiles!tasks_assigned_to_fkey(full_name)").eq("case_id", id).order("created_at", { ascending: false }),
    supabase.from("communications").select("*").eq("case_id", id).order("occurred_at", { ascending: false }),
    supabase.from("notes").select("*").eq("entity_type", "case").eq("entity_id", id).order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,full_name").eq("active", true).order("full_name"),
  ]);

  const setTask = setTaskStatusForm;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader
          title="Tareas"
          action={
            canWrite ? (
              <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Tarea</>} triggerVariant="ghost" triggerSize="sm" title="Nueva tarea" action={createTaskAction} submitLabel="Crear tarea">
                <TaskFields people={people ?? []} caseId={id} clientId={caseRow?.client_id ?? undefined} path={path} />
              </ModalForm>
            ) : undefined
          }
        />
        <CardBody className="space-y-2">
          {!tasks || tasks.length === 0 ? (
            <EmptyState description="Sin tareas." />
          ) : (
            tasks.map((t) => (
              <div key={t.id} className="rounded-brand-sm border border-brand-light p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-brand-dark">{t.title}</p>
                    <p className="text-xs text-brand-text">
                      {(t.assignee as { full_name: string } | null)?.full_name ?? "—"}
                      {t.due_date ? ` · vence ${formatDate(t.due_date)}` : ""}
                      {t.is_auto ? " · auto" : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <TaskStatusBadge status={t.status} />
                  </div>
                </div>
                {canWrite && t.status !== "completada" ? (
                  <form action={setTask} className="mt-2">
                    <input type="hidden" name="task_id" value={t.id} />
                    <input type="hidden" name="path" value={path} />
                    <button name="status" value="completada" className="btn btn-ghost btn-sm">Completar</button>
                  </form>
                ) : null}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader
            title="Comunicaciones"
            action={
              canWrite ? (
                <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Registrar</>} triggerVariant="ghost" triggerSize="sm" title="Registrar comunicación" action={addCommunicationAction} submitLabel="Registrar">
                  <CommunicationFields caseId={id} clientId={caseRow?.client_id ?? undefined} path={path} />
                </ModalForm>
              ) : undefined
            }
          />
          <CardBody className="space-y-3">
            {!comms || comms.length === 0 ? (
              <EmptyState description="Sin comunicaciones." />
            ) : (
              comms.map((m) => (
                <div key={m.id} className="border-l-2 border-brand-green/40 pl-3">
                  <p className="text-sm text-brand-ink">{m.summary}</p>
                  <p className="text-xs text-brand-text">
                    <Badge tone="blue">{COMMUNICATION_TYPE_META[m.type as CommunicationType].label}</Badge> {formatDateTime(m.occurred_at)}
                    {m.next_action ? ` · Próx: ${m.next_action}` : ""}
                  </p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Notas"
            action={
              canWrite ? (
                <ModalForm triggerLabel="Agregar" triggerVariant="ghost" triggerSize="sm" title="Agregar nota" action={addNoteAction} submitLabel="Guardar">
                  <NoteFields entityType="case" entityId={id} path={path} />
                </ModalForm>
              ) : undefined
            }
          />
          <CardBody className="space-y-2">
            {!notes || notes.length === 0 ? (
              <p className="py-3 text-center text-sm text-brand-text">Sin notas.</p>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="rounded-brand-sm bg-brand-light/50 p-2.5 text-sm">
                  <p className="text-brand-ink">{n.body}</p>
                  <p className="mt-1 text-xs text-brand-text">{formatDate(n.created_at)}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
