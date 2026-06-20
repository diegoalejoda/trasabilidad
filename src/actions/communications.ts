"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { communicationSchema } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";

export async function addCommunicationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = communicationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const d = parsed.data;
  const path = String(formData.get("path") ?? "");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("communications").insert({
    client_id: nn(d.client_id),
    case_id: nn(d.case_id),
    type: d.type,
    direction: nn(d.direction),
    summary: d.summary,
    next_action: nn(d.next_action),
    next_action_date: nn(d.next_action_date),
    responsible_id: user?.id ?? null,
  });
  if (error) return { error: error.message };
  if (path) revalidatePath(path);
  revalidatePath("/comunicaciones");
  return { success: "Comunicación registrada." };
}
