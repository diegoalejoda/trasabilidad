"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { debtSchema, certificateSchema, paymentSchema, pazSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";

export async function addDebtAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = debtSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("debts_to_purchase").insert({
    case_id: d.case_id,
    current_entity_id: nn(d.current_entity_id),
    current_entity_name: nn(d.current_entity_name),
    obligation_number: nn(d.obligation_number),
    certified_balance: d.certified_balance ?? null,
    payment_status: d.payment_status,
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cartera`);
  return { success: "Obligación agregada." };
}

export async function addCertificateAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = certificateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("balance_certificates").insert({
    debt_id: d.debt_id,
    case_id: d.case_id,
    financial_entity_id: nn(d.financial_entity_id),
    certified_amount: d.certified_amount ?? null,
    issue_date: nn(d.issue_date),
    expiry_date: nn(d.expiry_date),
    status: d.status,
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cartera`);
  return { success: "Certificado registrado." };
}

export async function addPaymentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = paymentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("payments").insert({
    case_id: d.case_id,
    debt_id: nn(d.debt_id),
    amount: d.amount ?? null,
    payment_date: nn(d.payment_date),
    method: nn(d.method),
    reference: nn(d.reference),
    status: d.status,
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cartera`);
  return { success: "Pago registrado." };
}

export async function addPazAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = pazSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("paz_y_salvos").insert({
    case_id: d.case_id,
    debt_id: nn(d.debt_id),
    financial_entity_id: nn(d.financial_entity_id),
    request_date: nn(d.request_date),
    received_date: nn(d.received_date),
    status: d.status,
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/cartera`);
  return { success: "Paz y salvo registrado." };
}

export async function setPazStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("paz_id") ?? "");
  const caseId = String(formData.get("case_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !status) return { error: "Datos incompletos." };
  const supabase = await createClient();
  const patch: { status: string; received_date?: string } = { status };
  if (status === "recibido") patch.received_date = new Date().toISOString().slice(0, 10);
  const { error } = await supabase
    .from("paz_y_salvos")
    .update(patch as never)
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/casos/${caseId}/cartera`);
  return { success: "Paz y salvo actualizado." };
}

/** Variante para <form action> (devuelve void). */
export async function setPazStatusForm(formData: FormData): Promise<void> {
  await setPazStatusAction(null, formData);
}
