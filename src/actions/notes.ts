"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { noteSchema } from "@/lib/validations";
import { zodError, type ActionState } from "@/actions/helpers";

export async function addNoteAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = noteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const path = String(formData.get("path") ?? "");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("notes").insert({
    entity_type: parsed.data.entity_type,
    entity_id: parsed.data.entity_id,
    body: parsed.data.body,
    created_by: user?.id ?? null,
  });
  if (error) return { error: error.message };
  if (path) revalidatePath(path);
  return { success: "Nota agregada." };
}
