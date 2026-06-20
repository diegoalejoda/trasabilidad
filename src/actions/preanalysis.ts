"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { preAnalysisSchema, riskProfileSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";
import { calcularCapacidad } from "@/lib/utils/finance";

export async function savePreAnalysisAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = preAnalysisSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const capacity = calcularCapacidad(
    d.income ?? 0,
    d.payroll_deductions ?? 0,
    (d.capacity_pct ?? 50) / 100,
  );

  const { error } = await supabase.from("pre_analyses").insert({
    case_id: d.case_id,
    income: d.income ?? null,
    payroll_deductions: d.payroll_deductions ?? null,
    capacity_pct: d.capacity_pct,
    debt_capacity: capacity,
    mora_type: nn(d.mora_type),
    has_embargo: d.has_embargo,
    embargo_details: nn(d.embargo_details),
    preliminary_risk: nn(d.preliminary_risk),
    possibility: nn(d.possibility),
    recommendation: nn(d.recommendation),
    observations: nn(d.observations),
    analyst_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/analisis`);
  revalidatePath(`/casos/${d.case_id}`);
  return { success: "Preanálisis guardado." };
}

export async function saveRiskProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = riskProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("risk_profiles").insert({
    case_id: d.case_id,
    financial_entity_id: nn(d.financial_entity_id),
    consulted_at: nn(d.consulted_at),
    result: nn(d.result),
    score: nn(d.score),
    risk_category: nn(d.risk_category),
    restrictions: nn(d.restrictions),
    observations: nn(d.observations),
    responsible_id: user?.id ?? null,
    source: "manual",
  });
  if (error) return { error: error.message };
  revalidatePath(`/casos/${d.case_id}/analisis`);
  return { success: "Perfilamiento registrado." };
}
