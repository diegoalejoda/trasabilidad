"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { caseSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";
import type { CaseStatus } from "@/types/domain";

export async function createCaseAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = caseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("credit_cases").insert({
    client_id: d.client_id,
    requested_amount: d.requested_amount ?? null,
    purpose: nn(d.purpose),
    assigned_advisor: nn(d.assigned_advisor) ?? user?.id ?? null,
    assigned_analyst: nn(d.assigned_analyst),
    recommended_entity_id: nn(d.recommended_entity_id),
    created_by: user?.id ?? null,
  });

  if (error) return { error: error.message };
  revalidatePath("/casos");
  revalidatePath("/tablero");
  revalidatePath(`/clientes/${d.client_id}`);
  return { success: "Caso creado correctamente." };
}

export async function updateCaseAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Caso no identificado." };
  const parsed = caseSchema.partial({ client_id: true }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase
    .from("credit_cases")
    .update({
      requested_amount: d.requested_amount ?? null,
      purpose: nn(d.purpose),
      assigned_advisor: nn(d.assigned_advisor),
      assigned_analyst: nn(d.assigned_analyst),
      recommended_entity_id: nn(d.recommended_entity_id),
    })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath(`/casos/${id}`);
  revalidatePath("/casos");
  return { success: "Caso actualizado." };
}

/** Cambio de estado directo (usado por el tablero Kanban). */
export async function changeCaseStatus(
  caseId: string,
  status: CaseStatus,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("credit_cases")
    .update({ status })
    .eq("id", caseId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/tablero");
  revalidatePath("/casos");
  revalidatePath(`/casos/${caseId}`);
  return { ok: true };
}

/** Cambio de estado vía formulario (permite registrar motivo de rechazo). */
export async function changeStatusForm(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("case_id") ?? "");
  const status = String(formData.get("status") ?? "") as CaseStatus;
  const rejection = String(formData.get("rejection_reason") ?? "");
  if (!id || !status) return { error: "Datos incompletos." };

  const supabase = await createClient();
  const patch: { status: CaseStatus; rejection_reason?: string | null } = { status };
  if (status === "no_viable") patch.rejection_reason = rejection || null;

  const { error } = await supabase.from("credit_cases").update(patch).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/casos/${id}`);
  revalidatePath("/casos");
  revalidatePath("/tablero");
  return { success: "Estado actualizado." };
}
