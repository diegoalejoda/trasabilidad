-- Función utilitaria: mantener updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

-- Catálogo de roles
create table public.roles (
  key user_role primary key,
  name text not null,
  description text
);
insert into public.roles(key,name,description) values
  ('admin','Administrador','Acceso total: usuarios, permisos, entidades y reportes.'),
  ('coordinator','Carla / Coordinadora','Registra clientes, solicita documentos, gestiona certificados y seguimiento.'),
  ('advisor','Asesor comercial','Gestiona sus propios clientes y casos.'),
  ('analyst','Analista de crédito','Preanálisis, perfilamiento, ofertas y decisiones de crédito.'),
  ('viewer','Usuario de consulta','Solo visualización de información autorizada.');

-- Perfiles (1:1 con auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Usuario',
  email text,
  phone text,
  role user_role not null default 'viewer',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- Entidades pagadoras de nómina
create table public.employers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  nit text,
  type text,
  contact_name text,
  contact_phone text,
  contact_email text,
  payment_day int,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Entidades financieras
create table public.financial_entities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  nit text,
  platform_name text,
  contact_name text,
  contact_phone text,
  contact_email text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Clientes / prospectos
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  document_type text not null default 'CC',
  document_number text not null,
  phone text,
  email text,
  employer_id uuid references public.employers(id) on delete set null,
  employment_type text,
  income numeric(14,2),
  current_deductions numeric(14,2),
  arrival_channel text,
  lead_source text,
  external_ref text,
  assigned_to uuid references public.profiles(id) on delete set null,
  status text not null default 'activo',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_type, document_number)
);
create trigger trg_clients_updated before update on public.clients
  for each row execute function public.set_updated_at();
create index idx_clients_assigned on public.clients(assigned_to);
create index idx_clients_employer on public.clients(employer_id);

-- Secuencia para código legible de caso
create sequence if not exists public.case_code_seq;

-- Casos de crédito
create table public.credit_cases (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default ('CASO-' || lpad(nextval('public.case_code_seq')::text, 5, '0')),
  client_id uuid not null references public.clients(id) on delete cascade,
  status case_status not null default 'nuevo_contacto',
  assigned_advisor uuid references public.profiles(id) on delete set null,
  assigned_analyst uuid references public.profiles(id) on delete set null,
  recommended_entity_id uuid references public.financial_entities(id) on delete set null,
  requested_amount numeric(14,2),
  purpose text,
  rejection_reason text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_cases_updated before update on public.credit_cases
  for each row execute function public.set_updated_at();
create index idx_cases_client on public.credit_cases(client_id);
create index idx_cases_status on public.credit_cases(status);
create index idx_cases_advisor on public.credit_cases(assigned_advisor);
create index idx_cases_analyst on public.credit_cases(assigned_analyst);
