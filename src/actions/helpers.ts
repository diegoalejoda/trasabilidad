import { z } from "zod";

export type ActionState = { error?: string; success?: string } | null;

/** Primer mensaje de error de un ZodError. */
export function zodError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Datos inválidos.";
}

/** Convierte "" en null para columnas opcionales. */
export function nn<T>(v: T | "" | undefined): T | null {
  return v === "" || v === undefined ? null : (v as T);
}
