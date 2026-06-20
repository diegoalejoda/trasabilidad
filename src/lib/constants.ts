import type {
  CaseStatus,
  DocumentCategory,
  DocumentStatus,
  OfferStatus,
  TaskStatus,
  TaskPriority,
  UserRole,
  CommunicationType,
  CertificateStatus,
  LibranzaStatus,
} from "@/types/domain";

export type BadgeTone = "green" | "yellow" | "blue" | "dark" | "red";

export const CASE_STATUS_META: Record<
  CaseStatus,
  { label: string; badge: BadgeTone }
> = {
  nuevo_contacto: { label: "Nuevo contacto", badge: "blue" },
  informacion_incompleta: { label: "Información incompleta", badge: "yellow" },
  documentos_pendientes: { label: "Documentos pendientes", badge: "yellow" },
  preanalisis_en_curso: { label: "Preanálisis en curso", badge: "blue" },
  pendiente_perfilamiento: { label: "Pendiente de perfilamiento", badge: "yellow" },
  perfilamiento_realizado: { label: "Perfilamiento realizado", badge: "green" },
  oferta_enviada: { label: "Oferta enviada", badge: "blue" },
  oferta_aceptada: { label: "Oferta aceptada", badge: "green" },
  certificados_pendientes: { label: "Certificados de saldo pendientes", badge: "yellow" },
  certificados_cargados: { label: "Certificados cargados", badge: "green" },
  pago_cartera_tramite: { label: "Pago de cartera en trámite", badge: "blue" },
  paz_salvos_pendientes: { label: "Paz y salvos pendientes", badge: "yellow" },
  libranza_tramite: { label: "Libranza en trámite", badge: "blue" },
  pendiente_visacion: { label: "Pendiente de visación", badge: "yellow" },
  desembolso_realizado: { label: "Desembolso realizado", badge: "green" },
  no_viable: { label: "No viable", badge: "red" },
  seguimiento_futuro: { label: "Seguimiento futuro", badge: "dark" },
  cerrado: { label: "Cerrado", badge: "dark" },
};

/** Orden del flujo / columnas del tablero Kanban. */
export const CASE_STATUS_ORDER: CaseStatus[] = [
  "nuevo_contacto",
  "informacion_incompleta",
  "documentos_pendientes",
  "preanalisis_en_curso",
  "pendiente_perfilamiento",
  "perfilamiento_realizado",
  "oferta_enviada",
  "oferta_aceptada",
  "certificados_pendientes",
  "certificados_cargados",
  "pago_cartera_tramite",
  "paz_salvos_pendientes",
  "libranza_tramite",
  "pendiente_visacion",
  "desembolso_realizado",
  "no_viable",
  "seguimiento_futuro",
  "cerrado",
];

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  identidad: "Documento de identidad",
  desprendibles_nomina: "Desprendibles de nómina",
  certificado_saldo: "Certificado de saldo",
  soporte_pago: "Soporte de pago",
  paz_y_salvo: "Paz y salvo",
  soporte_perfilamiento: "Soporte de perfilamiento",
  soporte_desembolso: "Soporte de desembolso",
  otro: "Otro documento",
};

export const DOCUMENT_STATUS_META: Record<
  DocumentStatus,
  { label: string; badge: BadgeTone }
> = {
  pendiente: { label: "Pendiente", badge: "yellow" },
  recibido: { label: "Recibido", badge: "green" },
  rechazado: { label: "Rechazado", badge: "red" },
  vencido: { label: "Vencido", badge: "dark" },
};

export const OFFER_STATUS_META: Record<
  OfferStatus,
  { label: string; badge: BadgeTone }
> = {
  borrador: { label: "Borrador", badge: "dark" },
  enviada: { label: "Enviada", badge: "blue" },
  aceptada: { label: "Aceptada", badge: "green" },
  rechazada: { label: "Rechazada", badge: "red" },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; badge: BadgeTone }
> = {
  abierta: { label: "Abierta", badge: "yellow" },
  en_progreso: { label: "En progreso", badge: "blue" },
  completada: { label: "Completada", badge: "green" },
  cancelada: { label: "Cancelada", badge: "dark" },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; badge: BadgeTone }
> = {
  baja: { label: "Baja", badge: "blue" },
  media: { label: "Media", badge: "yellow" },
  alta: { label: "Alta", badge: "red" },
};

export const CERTIFICATE_STATUS_META: Record<
  CertificateStatus,
  { label: string; badge: BadgeTone }
> = {
  pendiente: { label: "Pendiente", badge: "yellow" },
  vigente: { label: "Vigente", badge: "green" },
  cargado: { label: "Cargado", badge: "green" },
  vencido: { label: "Vencido", badge: "red" },
};

export const LIBRANZA_STATUS_META: Record<
  LibranzaStatus,
  { label: string; badge: BadgeTone }
> = {
  pendiente: { label: "Pendiente", badge: "yellow" },
  en_tramite: { label: "En trámite", badge: "blue" },
  enviada: { label: "Enviada", badge: "blue" },
  visada: { label: "Visada", badge: "green" },
  rechazada: { label: "Rechazada", badge: "red" },
};

export const COMMUNICATION_TYPE_META: Record<
  CommunicationType,
  { label: string }
> = {
  llamada: { label: "Llamada" },
  correo: { label: "Correo" },
  whatsapp: { label: "WhatsApp" },
  nota_interna: { label: "Nota interna" },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  coordinator: "Coordinadora",
  advisor: "Asesor comercial",
  analyst: "Analista de crédito",
  viewer: "Consulta",
};

export const EMPLOYMENT_TYPES = [
  "docente",
  "pensionado",
  "empleado_publico",
  "otro",
] as const;

export const ARRIVAL_CHANNELS = [
  "oficina",
  "whatsapp",
  "landing",
  "referido",
  "redes",
  "otro",
] as const;

export const STAFF_ROLES: UserRole[] = ["admin", "coordinator", "analyst"];
export const CAN_CREATE_ROLES: UserRole[] = [
  "admin",
  "coordinator",
  "analyst",
  "advisor",
];
