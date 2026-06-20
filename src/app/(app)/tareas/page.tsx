import Link from "next/link";
import { Plus, Bell, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { TaskStatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { TaskFields } from "@/components/forms/TaskFields";
import { createTaskAction, setTaskStatusForm } from "@/actions/tasks";
import { markNotificationsRead } from "@/actions/notifications";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import type { TaskStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

const FILTERS: { key: TaskStatus | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "abierta", label: "Abiertas" },
  { key: "en_progreso", label: "En progreso" },
  { key: "completada", label: "Completadas" },
];

export default async function TareasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { userId, profile } = await requireProfile();
  const { status } = await searchParams;
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);

  let q = supabase
    .from("tasks")
    .select("*, assignee:profiles!tasks_assigned_to_fkey(full_name), credit_cases(id,code)")
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(200);
  if (status && status !== "todas") q = q.eq("status", status as TaskStatus);

  const [{ data: tasks }, { data: notifications }, { data: people }] = await Promise.all([
    q,
    supabase.from("notifications").select("*").eq("recipient_id", userId).order("created_at", { ascending: false }).limit(20),
    supabase.from("profiles").select("id,full_name").eq("active", true).order("full_name"),
  ]);

  const unread = (notifications ?? []).filter((n) => !n.read).length;
  const setTask = setTaskStatusForm;

  return (
    <div>
      <PageHeader
        eyebrow="Operación"
        title="Tareas"
        description="Control de tareas y responsables."
        actions={
          canWrite ? (
            <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nueva tarea</>} title="Crear tarea" action={createTaskAction} submitLabel="Crear tarea">
              <TaskFields people={people ?? []} path="/tareas" />
            </ModalForm>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link key={f.key} href={f.key === "todas" ? "/tareas" : `/tareas?status=${f.key}`} className={`badge ${(!status && f.key === "todas") || status === f.key ? "badge-green" : "badge-dark"}`}>
                {f.label}
              </Link>
            ))}
          </div>

          {!tasks || tasks.length === 0 ? (
            <EmptyState title="Sin tareas" description="No hay tareas con este filtro." />
          ) : (
            <Table>
              <THead>
                <tr><Th>Tarea</Th><Th>Responsable</Th><Th>Caso</Th><Th>Vence</Th><Th>Prioridad</Th><Th>Estado</Th>{canWrite ? <Th></Th> : null}</tr>
              </THead>
              <tbody>
                {tasks.map((t) => (
                  <Tr key={t.id}>
                    <Td className="font-bold text-brand-dark">{t.title}{t.is_auto ? <span className="ml-1 text-[10px] font-normal text-brand-text">(auto)</span> : null}</Td>
                    <Td className="text-brand-text">{(t.assignee as { full_name: string } | null)?.full_name ?? "—"}</Td>
                    <Td>
                      {(t.credit_cases as { id: string; code: string } | null) ? (
                        <Link href={`/casos/${(t.credit_cases as { id: string }).id}`} className="font-bold text-brand-greenDark hover:underline">{(t.credit_cases as { code: string }).code}</Link>
                      ) : "—"}
                    </Td>
                    <Td className="text-brand-text">{t.due_date ? formatDate(t.due_date) : "—"}</Td>
                    <Td><PriorityBadge priority={t.priority} /></Td>
                    <Td><TaskStatusBadge status={t.status} /></Td>
                    {canWrite ? (
                      <Td>
                        {t.status !== "completada" ? (
                          <form action={setTask}>
                            <input type="hidden" name="task_id" value={t.id} />
                            <input type="hidden" name="path" value="/tareas" />
                            <button name="status" value="completada" className="btn btn-ghost btn-sm" title="Completar"><Check className="h-4 w-4" /></button>
                          </form>
                        ) : null}
                      </Td>
                    ) : null}
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>

        <Card>
          <CardHeader
            title={<span className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notificaciones</span>}
            action={
              unread > 0 ? (
                <form action={markNotificationsRead}>
                  <button className="text-xs font-bold text-brand-greenDark hover:underline">Marcar leídas</button>
                </form>
              ) : undefined
            }
          />
          <CardBody className="space-y-2">
            {!notifications || notifications.length === 0 ? (
              <p className="py-3 text-center text-sm text-brand-text">Sin notificaciones.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={`rounded-brand-sm border p-2.5 ${n.read ? "border-brand-light" : "border-brand-green/40 bg-brand-green/5"}`}>
                  <p className="text-sm font-bold text-brand-dark">{n.title}</p>
                  {n.body ? <p className="text-xs text-brand-text">{n.body}</p> : null}
                  <p className="mt-1 text-[11px] text-brand-text/80">{formatDateTime(n.created_at)}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
