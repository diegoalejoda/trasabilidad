"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { libranzaSchema, disbursementSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";

export async function saveLibranzaAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = libranzaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();

  const payload = {
    case_id: d.case_id,
    type: d.type,
    platform: nn(d.platform),
    cupo_requested: d.cupo_requested,
    cupo_value: d.cupo_value ?? null,
    status: d.status,
    sent_date: nn(d.sent_date),
    visacion_date: nn(d.visacion_date),
    employer_id: nn(d.employer_id),
    observations: nn(d.observations),
  };

  const { data: existing } = await supabase
    .from("libranzas")
    .select("id")
    .eq("case_id", d.case_id)
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("libranzas").update(payload).eq("id", existing.id)
    : await supabase.from("libranzas").insert(payload);

  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cierre`);
  revalidatePath(`/casos/${d.case_id}`);
  return { success: "Libranza guardada." };
}

export async function saveDisbursementAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = disbursementSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const payload = {
    case_id: d.case_id,
    disbursement_date: nn(d.disbursement_date),
    remnant_amount: d.remnant_amount ?? null,
    method: nn(d.method),
    reference: nn(d.reference),
    status: d.status,
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
  };

  const { data: existing } = await supabase
    .from("disbursements")
    .select("id")
    .eq("case_id", d.case_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("disbursements").update(payload).eq("id", existing.id)
    : await supabase.from("disbursements").insert(payload);

  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cierre`);
  revalidatePath(`/casos/${d.case_id}`);
  return { success: "Desembolso guardado." };
}
