"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { clientSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";

export async function createClientAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = clientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("clients").insert({
    full_name: d.full_name,
    document_type: d.document_type || "CC",
    document_number: d.document_number,
    phone: nn(d.phone),
    email: nn(d.email),
    employer_id: nn(d.employer_id),
    employment_type: nn(d.employment_type),
    income: d.income ?? null,
    current_deductions: d.current_deductions ?? null,
    arrival_channel: nn(d.arrival_channel),
    assigned_to: nn(d.assigned_to) ?? user?.id ?? null,
    notes: nn(d.notes),
    created_by: user?.id ?? null,
  });

  if (error)
    return {
      error: error.code === "23505"
        ? "Ya existe un cliente con ese documento."
        : error.message,
    };
  revalidatePath("/clientes");
  return { success: "Cliente creado correctamente." };
}

export async function updateClientAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Cliente no identificado." };
  const parsed = clientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase
    .from("clients")
    .update({
      full_name: d.full_name,
      document_type: d.document_type || "CC",
      document_number: d.document_number,
      phone: nn(d.phone),
      email: nn(d.email),
      employer_id: nn(d.employer_id),
      employment_type: nn(d.employment_type),
      income: d.income ?? null,
      current_deductions: d.current_deductions ?? null,
      arrival_channel: nn(d.arrival_channel),
      assigned_to: nn(d.assigned_to),
      notes: nn(d.notes),
    })
    .eq("id", id);

  if (error)
    return {
      error: error.code === "23505"
        ? "Ya existe un cliente con ese documento."
        : error.message,
    };
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { success: "Cliente actualizado." };
}
