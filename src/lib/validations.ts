import { z } from "zod";

/* Helpers: los formularios envían strings; normalizamos vacíos a undefined. */
const optStr = z.preprocess(
  (v) => (v === "" || v === null ? undefined : v),
  z.string().trim().optional(),
);
const optNum = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : v),
  z.coerce.number().optional(),
);
const optDate = z.preprocess(
  (v) => (v === "" || v === null ? undefined : v),
  z.string().optional(),
);
const reqStr = (msg = "Campo obligatorio") => z.string().trim().min(1, msg);

export const clientSchema = z.object({
  full_name: reqStr("El nombre es obligatorio"),
  document_type: z.string().trim().default("CC"),
  document_number: reqStr("El documento es obligatorio"),
  phone: optStr,
  email: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.string().email("Correo inválido").optional(),
  ),
  employer_id: optStr,
  employment_type: optStr,
  income: optNum,
  current_deductions: optNum,
  arrival_channel: optStr,
  assigned_to: optStr,
  notes: optStr,
});
export type ClientInput = z.infer<typeof clientSchema>;

export const caseSchema = z.object({
  client_id: reqStr("El cliente es obligatorio"),
  requested_amount: optNum,
  purpose: optStr,
  assigned_advisor: optStr,
  assigned_analyst: optStr,
  recommended_entity_id: optStr,
});
export type CaseInput = z.infer<typeof caseSchema>;

export const preAnalysisSchema = z.object({
  case_id: reqStr(),
  income: optNum,
  payroll_deductions: optNum,
  capacity_pct: z.coerce.number().min(0).max(100).default(50),
  mora_type: optStr,
  has_embargo: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
  embargo_details: optStr,
  preliminary_risk: optStr,
  possibility: optStr,
  recommendation: optStr,
  observations: optStr,
});

export const riskProfileSchema = z.object({
  case_id: reqStr(),
  financial_entity_id: optStr,
  consulted_at: optDate,
  result: optStr,
  score: optStr,
  risk_category: optStr,
  restrictions: optStr,
  observations: optStr,
});

export const offerSchema = z.object({
  case_id: reqStr(),
  financial_entity_id: optStr,
  requested_amount: optNum,
  approved_amount: optNum,
  monthly_rate: optNum,
  term_months: optNum,
  cartera_purchase_value: optNum,
  deductions: optNum,
  status: z.enum(["borrador", "enviada", "aceptada", "rechazada"]).default("borrador"),
  observations: optStr,
});

export const debtSchema = z.object({
  case_id: reqStr(),
  current_entity_id: optStr,
  current_entity_name: optStr,
  obligation_number: optStr,
  certified_balance: optNum,
  payment_status: z.enum(["pendiente", "en_tramite", "pagado"]).default("pendiente"),
  observations: optStr,
});

export const certificateSchema = z.object({
  debt_id: reqStr(),
  case_id: reqStr(),
  financial_entity_id: optStr,
  certified_amount: optNum,
  issue_date: optDate,
  expiry_date: optDate,
  status: z.enum(["pendiente", "vigente", "cargado", "vencido"]).default("pendiente"),
  observations: optStr,
});

export const paymentSchema = z.object({
  case_id: reqStr(),
  debt_id: optStr,
  amount: optNum,
  payment_date: optDate,
  method: optStr,
  reference: optStr,
  status: z.enum(["pendiente", "pagado", "parcial"]).default("pendiente"),
  observations: optStr,
});

export const pazSchema = z.object({
  case_id: reqStr(),
  debt_id: optStr,
  financial_entity_id: optStr,
  request_date: optDate,
  received_date: optDate,
  status: z.enum(["pendiente", "solicitado", "recibido"]).default("pendiente"),
  observations: optStr,
});

export const libranzaSchema = z.object({
  case_id: reqStr(),
  type: z.enum(["digital", "manual"]).default("digital"),
  platform: optStr,
  cupo_requested: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
  cupo_value: optNum,
  status: z
    .enum(["pendiente", "en_tramite", "enviada", "visada", "rechazada"])
    .default("pendiente"),
  sent_date: optDate,
  visacion_date: optDate,
  employer_id: optStr,
  observations: optStr,
});

export const disbursementSchema = z.object({
  case_id: reqStr(),
  disbursement_date: optDate,
  remnant_amount: optNum,
  method: optStr,
  reference: optStr,
  status: z.enum(["pendiente", "en_proceso", "realizado"]).default("pendiente"),
  observations: optStr,
});

export const taskSchema = z.object({
  title: reqStr("El título es obligatorio"),
  description: optStr,
  client_id: optStr,
  case_id: optStr,
  assigned_to: optStr,
  priority: z.enum(["baja", "media", "alta"]).default("media"),
  due_date: optDate,
  status: z.enum(["abierta", "en_progreso", "completada", "cancelada"]).default("abierta"),
});

export const communicationSchema = z.object({
  client_id: optStr,
  case_id: optStr,
  type: z.enum(["llamada", "correo", "whatsapp", "nota_interna"]).default("nota_interna"),
  direction: optStr,
  summary: reqStr("El resumen es obligatorio"),
  next_action: optStr,
  next_action_date: optDate,
});

export const noteSchema = z.object({
  entity_type: reqStr(),
  entity_id: reqStr(),
  body: reqStr("La nota no puede estar vacía"),
});

export const documentMetaSchema = z.object({
  client_id: optStr,
  case_id: optStr,
  category: z.enum([
    "identidad",
    "desprendibles_nomina",
    "certificado_saldo",
    "soporte_pago",
    "paz_y_salvo",
    "soporte_perfilamiento",
    "soporte_desembolso",
    "otro",
  ]),
  title: optStr,
  expiry_date: optDate,
  observation: optStr,
});

export const followUpSchema = z.object({
  case_id: optStr,
  client_id: optStr,
  reason: z.enum(["bajada_tasas", "aumento_nomina", "fin_embargo", "otro"]).default("otro"),
  condition_description: optStr,
  scheduled_date: optDate,
  status: z.enum(["pendiente", "reprogramado", "completado", "cancelado"]).default("pendiente"),
});

export const employerSchema = z.object({
  name: reqStr("El nombre es obligatorio"),
  nit: optStr,
  type: optStr,
  contact_name: optStr,
  contact_phone: optStr,
  contact_email: optStr,
  payment_day: optNum,
  notes: optStr,
});

export const financialEntitySchema = z.object({
  name: reqStr("El nombre es obligatorio"),
  nit: optStr,
  platform_name: optStr,
  contact_name: optStr,
  contact_phone: optStr,
  contact_email: optStr,
  notes: optStr,
});

export const profileSchema = z.object({
  id: optStr,
  full_name: reqStr("El nombre es obligatorio"),
  email: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.string().email("Correo inválido").optional(),
  ),
  phone: optStr,
  role: z.enum(["admin", "coordinator", "advisor", "analyst", "viewer"]),
  active: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()).default(true),
});

/** Valida archivos cargados: tipo MIME permitido y tamaño máximo (10 MB). */
export const ALLOWED_MIME = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function validateFile(file: File): string | null {
  if (!file || file.size === 0) return "Selecciona un archivo válido.";
  if (file.size > MAX_FILE_BYTES) return "El archivo supera el límite de 10 MB.";
  if (!ALLOWED_MIME.includes(file.type))
    return "Tipo de archivo no permitido (PDF, imagen o Word).";
  return null;
}
