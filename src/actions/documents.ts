"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { documentMetaSchema, validateFile } from "@/lib/validations";
import { zodError, nn, type ActionState } from "@/actions/helpers";
import type { DocumentStatus } from "@/types/domain";

const BUCKET = "documents";

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
}

/** Carga un archivo al bucket privado y registra el documento. */
export async function uploadDocumentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const meta = documentMetaSchema.safeParse(Object.fromEntries(formData));
  if (!meta.success) return { error: zodError(meta.error) };
  const d = meta.data;
  const path = String(formData.get("path") ?? "");
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0)
    return { error: "Selecciona un archivo." };
  const fileError = validateFile(file);
  if (fileError) return { error: fileError };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const folder = d.case_id ? `cases/${d.case_id}` : d.client_id ? `clients/${d.client_id}` : "otros";
  const storagePath = `${folder}/${Date.now()}-${safeName(file.name)}`;

  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });
  if (upErr) return { error: `No se pudo subir el archivo: ${upErr.message}` };

  const { error } = await supabase.from("documents").insert({
    client_id: nn(d.client_id),
    case_id: nn(d.case_id),
    category: d.category,
    status: "recibido",
    title: nn(d.title) ?? file.name,
    storage_path: storagePath,
    file_name: file.name,
    mime_type: file.type,
    size_bytes: file.size,
    expiry_date: nn(d.expiry_date),
    observation: nn(d.observation),
    uploaded_by: user?.id ?? null,
    uploaded_at: new Date().toISOString(),
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return { error: error.message };
  }
  if (path) revalidatePath(path);
  revalidatePath("/documentos");
  return { success: "Documento cargado." };
}

/** Registra un documento pendiente (sin archivo) para solicitarlo. */
export async function requestDocumentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const meta = documentMetaSchema.safeParse(Object.fromEntries(formData));
  if (!meta.success) return { error: zodError(meta.error) };
  const d = meta.data;
  const path = String(formData.get("path") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("documents").insert({
    client_id: nn(d.client_id),
    case_id: nn(d.case_id),
    category: d.category,
    status: "pendiente",
    title: nn(d.title),
    expiry_date: nn(d.expiry_date),
    observation: nn(d.observation),
  });
  if (error) return { error: error.message };
  if (path) revalidatePath(path);
  revalidatePath("/documentos");
  return { success: "Documento solicitado (pendiente)." };
}

export async function setDocumentStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = String(formData.get("doc_id") ?? "");
  const status = String(formData.get("status") ?? "") as DocumentStatus;
  const path = String(formData.get("path") ?? "");
  if (!id || !status) return { error: "Datos incompletos." };
  const supabase = await createClient();
  const { error } = await supabase.from("documents").update({ status }).eq("id", id);
  if (error) return { error: error.message };
  if (path) revalidatePath(path);
  revalidatePath("/documentos");
  return { success: "Estado del documento actualizado." };
}

/** Variante para <form action> (devuelve void). */
export async function setDocumentStatusForm(formData: FormData): Promise<void> {
  await setDocumentStatusAction(null, formData);
}

/** Genera un enlace firmado temporal para descargar un documento privado. */
export async function getDocumentUrl(
  documentId: string,
): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient();
  const { data: doc } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", documentId)
    .maybeSingle();
  if (!doc?.storage_path) return { error: "El documento no tiene archivo." };

  const ttl = Number(process.env.SIGNED_URL_TTL_SECONDS ?? 120);
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(doc.storage_path, ttl);
  if (error || !data) return { error: "No se pudo generar el enlace." };
  return { url: data.signedUrl };
}
