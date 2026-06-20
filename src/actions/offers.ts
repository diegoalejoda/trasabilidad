"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { offerSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";
import { calcularCuota, calcularRemanente } from "@/lib/utils/finance";
import type { OfferStatus } from "@/types/domain";

export async function saveOfferAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = offerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const base = d.approved_amount ?? d.requested_amount ?? 0;
  const monthly_payment = calcularCuota(base, d.monthly_rate ?? 0, d.term_months ?? 0);
  const estimated_remnant = calcularRemanente(
    d.approved_amount ?? 0,
    d.cartera_purchase_value ?? 0,
  );

  const { error } = await supabase.from("offers").insert({
    case_id: d.case_id,
    financial_entity_id: nn(d.financial_entity_id),
    requested_amount: d.requested_amount ?? null,
    approved_amount: d.approved_amount ?? null,
    monthly_rate: d.monthly_rate ?? null,
    term_months: d.term_months ?? null,
    monthly_payment,
    deductions: d.deductions ?? null,
    cartera_purchase_value: d.cartera_purchase_value ?? null,
    estimated_remnant,
    status: d.status,
    observations: nn(d.observations),
    created_by: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/analisis`);
  revalidatePath(`/casos/${d.case_id}`);
  return { success: "Oferta guardada." };
}

export async function setOfferStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const offerId = String(formData.get("offer_id") ?? "");
  const status = String(formData.get("status") ?? "") as OfferStatus;
  const caseId = String(formData.get("case_id") ?? "");
  if (!offerId || !status) return { error: "Datos incompletos." };

  const supabase = await createClient();
  const { error } = await supabase.from("offers").update({ status }).eq("id", offerId);
  if (error) return { error: error.message };
  revalidatePath(`/casos/${caseId}/analisis`);
  revalidatePath(`/casos/${caseId}`);
  return { success: "Estado de la oferta actualizado." };
}

/** Variante para <form action> (devuelve void). */
export async function setOfferStatusForm(formData: FormData): Promise<void> {
  await setOfferStatusAction(null, formData);
}
