"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { employerSchema, financialEntitySchema, profileSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";

export async function saveEmployerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  const parsed = employerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const payload = {
    name: d.name,
    nit: nn(d.nit),
    type: nn(d.type),
    contact_name: nn(d.contact_name),
    contact_phone: nn(d.contact_phone),
    contact_email: nn(d.contact_email),
    payment_day: d.payment_day ?? null,
    notes: nn(d.notes),
  };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("employers").update(payload).eq("id", id)
    : await supabase.from("employers").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/pagadoras");
  return { success: "Pagaduría guardada." };
}

export async function saveEntityAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  const parsed = financialEntitySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const payload = {
    name: d.name,
    nit: nn(d.nit),
    platform_name: nn(d.platform_name),
    contact_name: nn(d.contact_name),
    contact_phone: nn(d.contact_phone),
    contact_email: nn(d.contact_email),
    notes: nn(d.notes),
  };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("financial_entities").update(payload).eq("id", id)
    : await supabase.from("financial_entities").insert(payload);
  if (error) return { error: error.message };
  revalidatePath("/admin/entidades");
  return { success: "Entidad guardada." };
}

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Perfil no identificado." };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: d.full_name,
      phone: nn(d.phone),
      role: d.role,
      active: d.active,
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/usuarios");
  return { success: "Usuario actualizado." };
}
