-- Tareas
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  client_id uuid references public.clients(id) on delete cascade,
  case_id uuid references public.credit_cases(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  priority task_priority not null default 'media',
  due_date date,
  status task_status not null default 'abierta',
  is_auto boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_tasks_updated before update on public.tasks
  for each row execute function public.set_updated_at();
create index idx_tasks_assigned on public.tasks(assigned_to);
create index idx_tasks_case on public.tasks(case_id);
create index idx_tasks_status on public.tasks(status);
create index idx_tasks_due on public.tasks(due_date) where due_date is not null;

-- Comunicaciones (registro manual; estructura lista para WhatsApp/correo en fase 2)
create table public.communications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  case_id uuid references public.credit_cases(id) on delete cascade,
  type communication_type not null default 'nota_interna',
  direction text,
  occurred_at timestamptz not null default now(),
  summary text not null,
  next_action text,
  next_action_date date,
  responsible_id uuid references public.profiles(id) on delete set null,
  external_id text,
  raw jsonb,
  created_at timestamptz not null default now()
);
create index idx_comms_client on public.communications(client_id);
create index idx_comms_case on public.communications(case_id);

-- Notas / observaciones (polimórfica)
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  body text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_notes_entity on public.notes(entity_type, entity_id);

-- Seguimiento futuro (casos no viables / condiciones cambian)
create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.credit_cases(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade,
  reason followup_reason not null default 'otro',
  condition_description text,
  scheduled_date date,
  status followup_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_followups_updated before update on public.follow_ups
  for each row execute function public.set_updated_at();
create index idx_followups_scheduled on public.follow_ups(scheduled_date) where status = 'pendiente';

-- Notificaciones in-app
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'info',
  title text not null,
  body text,
  related_entity_type text,
  related_entity_id uuid,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_notifications_recipient on public.notifications(recipient_id, read);

-- Auditoría de acciones
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);
create index idx_audit_table_record on public.audit_logs(table_name, record_id);
create index idx_audit_created on public.audit_logs(created_at desc);
