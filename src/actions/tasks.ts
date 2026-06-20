"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";
import type { TaskStatus } from "@/types/domain";

export async function createTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const path = String(formData.get("path") ?? "");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("tasks").insert({
    title: d.title,
    description: nn(d.description),
    client_id: nn(d.client_id),
    case_id: nn(d.case_id),
    assigned_to: nn(d.assigned_to) ?? user?.id ?? null,
    priority: d.priority,
    due_date: nn(d.due_date),
    status: d.status,
    created_by: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath("/tareas");
  if (path) revalidatePath(path);
  return { success: "Tarea creada." };
}

export async function setTaskStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("task_id") ?? "");
  const status = String(formData.get("status") ?? "") as TaskStatus;
  const path = String(formData.get("path") ?? "");
  if (!id || !status) return { error: "Datos incompletos." };

  const supabase = await createClient();
  const patch: { status: TaskStatus; completed_at?: string | null } = { status };
  patch.completed_at = status === "completada" ? new Date().toISOString() : null;
  const { error } = await supabase.from("tasks").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/tareas");
  if (path) revalidatePath(path);
  return { success: "Tarea actualizada." };
}

/** Variante para <form action> (devuelve void). */
export async function setTaskStatusForm(formData: FormData): Promise<void> {
  await setTaskStatusAction(null, formData);
}
