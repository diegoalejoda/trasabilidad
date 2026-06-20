-- Extensiones
create extension if not exists pgcrypto;

-- Tipos enumerados del dominio
create type user_role as enum ('admin','coordinator','advisor','analyst','viewer');

create type case_status as enum (
  'nuevo_contacto','informacion_incompleta','documentos_pendientes','preanalisis_en_curso',
  'pendiente_perfilamiento','perfilamiento_realizado','oferta_enviada','oferta_aceptada',
  'certificados_pendientes','certificados_cargados','pago_cartera_tramite','paz_salvos_pendientes',
  'libranza_tramite','pendiente_visacion','desembolso_realizado','no_viable','seguimiento_futuro','cerrado'
);

create type document_category as enum (
  'identidad','desprendibles_nomina','certificado_saldo','soporte_pago','paz_y_salvo',
  'soporte_perfilamiento','soporte_desembolso','otro'
);
create type document_status as enum ('pendiente','recibido','rechazado','vencido');
create type offer_status as enum ('borrador','enviada','aceptada','rechazada');
create type task_status as enum ('abierta','en_progreso','completada','cancelada');
create type task_priority as enum ('baja','media','alta');
create type communication_type as enum ('llamada','correo','whatsapp','nota_interna');
create type payment_status as enum ('pendiente','pagado','parcial');
create type followup_reason as enum ('bajada_tasas','aumento_nomina','fin_embargo','otro');
create type followup_status as enum ('pendiente','reprogramado','completado','cancelado');
create type debt_payment_status as enum ('pendiente','en_tramite','pagado');
create type certificate_status as enum ('pendiente','vigente','vencido','cargado');
create type paz_status as enum ('pendiente','solicitado','recibido');
create type libranza_type as enum ('digital','manual');
create type libranza_status as enum ('pendiente','en_tramite','enviada','visada','rechazada');
create type disbursement_status as enum ('pendiente','en_proceso','realizado');
