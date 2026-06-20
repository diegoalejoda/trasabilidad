// Edge Function: escáner de seguimientos y tareas vencidas.
// Programar con pg_cron / Scheduled Functions (p. ej. diaria 07:15).
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const today = new Date().toISOString().slice(0, 10);
  const notifs: Record<string, unknown>[] = [];

  // Seguimientos programados que ya llegaron.
  const { data: due } = await supabase
    .from("follow_ups")
    .select("id,case_id,responsible_id,scheduled_date")
    .eq("status", "pendiente")
    .lte("scheduled_date", today);

  for (const f of due ?? []) {
    if (f.responsible_id) {
      notifs.push({
        recipient_id: f.responsible_id,
        type: "seguimiento",
        title: "Seguimiento programado",
        body: `Hay un seguimiento de caso pendiente desde ${f.scheduled_date}.`,
        related_entity_type: "case",
        related_entity_id: f.case_id,
      });
    }
  }

  // Tareas vencidas no completadas.
  const { data: overdue } = await supabase
    .from("tasks")
    .select("id,assigned_to,title,due_date")
    .in("status", ["abierta", "en_progreso"])
    .lt("due_date", today);

  for (const t of overdue ?? []) {
    if (t.assigned_to) {
      notifs.push({
        recipient_id: t.assigned_to,
        type: "tarea_vencida",
        title: "Tarea vencida",
        body: `La tarea «${t.title}» venció el ${t.due_date}.`,
        related_entity_type: "task",
        related_entity_id: t.id,
      });
    }
  }

  if (notifs.length) await supabase.from("notifications").insert(notifs);

  return new Response(
    JSON.stringify({ followups: due?.length ?? 0, overdue_tasks: overdue?.length ?? 0 }),
    { headers: { "Content-Type": "application/json" } },
  );
});
