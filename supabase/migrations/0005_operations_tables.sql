-- Pagos de cartera / soportes de pago
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  debt_id uuid references public.debts_to_purchase(id) on delete set null,
  amount numeric(14,2),
  payment_date date,
  method text,
  reference text,
  support_document_id uuid references public.documents(id) on delete set null,
  status payment_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_payments_updated before update on public.payments
  for each row execute function public.set_updated_at();
create index idx_payments_case on public.payments(case_id);
create index idx_payments_debt on public.payments(debt_id);

-- Paz y salvos
create table public.paz_y_salvos (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  debt_id uuid references public.debts_to_purchase(id) on delete set null,
  financial_entity_id uuid references public.financial_entities(id) on delete set null,
  request_date date,
  received_date date,
  document_id uuid references public.documents(id) on delete set null,
  status paz_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_paz_updated before update on public.paz_y_salvos
  for each row execute function public.set_updated_at();
create index idx_paz_case on public.paz_y_salvos(case_id);

-- Libranzas y visación
create table public.libranzas (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  type libranza_type not null default 'digital',
  platform text,
  cupo_requested boolean not null default false,
  cupo_value numeric(14,2),
  status libranza_status not null default 'pendiente',
  sent_date date,
  visacion_date date,
  employer_id uuid references public.employers(id) on delete set null,
  support_document_id uuid references public.documents(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_libranzas_updated before update on public.libranzas
  for each row execute function public.set_updated_at();
create index idx_libranzas_case on public.libranzas(case_id);

-- Desembolsos
create table public.disbursements (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  disbursement_date date,
  remnant_amount numeric(14,2),
  method text,
  reference text,
  support_document_id uuid references public.documents(id) on delete set null,
  status disbursement_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_disbursements_updated before update on public.disbursements
  for each row execute function public.set_updated_at();
create index idx_disbursements_case on public.disbursements(case_id);
