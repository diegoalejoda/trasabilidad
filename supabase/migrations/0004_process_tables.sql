-- Preanálisis financiero
create table public.pre_analyses (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  income numeric(14,2),
  payroll_deductions numeric(14,2),
  other_obligations jsonb not null default '[]'::jsonb,
  capacity_pct numeric(5,2) not null default 50,
  debt_capacity numeric(14,2),
  mora_type text,
  has_embargo boolean not null default false,
  embargo_details text,
  preliminary_risk text,
  possibility text,
  recommendation text,
  observations text,
  analyst_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_preanalyses_updated before update on public.pre_analyses
  for each row execute function public.set_updated_at();
create index idx_preanalyses_case on public.pre_analyses(case_id);

-- Perfilamiento / consulta en centrales (registro manual; estructura lista para integración)
create table public.risk_profiles (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  financial_entity_id uuid references public.financial_entities(id) on delete set null,
  consulted_at date,
  result text,
  score text,
  risk_category text,
  restrictions text,
  responsible_id uuid references public.profiles(id) on delete set null,
  support_document_id uuid references public.documents(id) on delete set null,
  source text not null default 'manual',
  external_ref text,
  raw_payload jsonb,
  observations text,
  created_at timestamptz not null default now()
);
create index idx_riskprofiles_case on public.risk_profiles(case_id);

-- Ofertas (una o varias por caso)
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  financial_entity_id uuid references public.financial_entities(id) on delete set null,
  requested_amount numeric(14,2),
  approved_amount numeric(14,2),
  monthly_rate numeric(7,4),
  term_months int,
  monthly_payment numeric(14,2),
  deductions numeric(14,2),
  cartera_purchase_value numeric(14,2),
  estimated_remnant numeric(14,2),
  status offer_status not null default 'borrador',
  observations text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_offers_updated before update on public.offers
  for each row execute function public.set_updated_at();
create index idx_offers_case on public.offers(case_id);

-- Compra de cartera: obligaciones a comprar
create table public.debts_to_purchase (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  current_entity_id uuid references public.financial_entities(id) on delete set null,
  current_entity_name text,
  obligation_number text,
  certified_balance numeric(14,2),
  payment_status debt_payment_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_debts_updated before update on public.debts_to_purchase
  for each row execute function public.set_updated_at();
create index idx_debts_case on public.debts_to_purchase(case_id);

-- Certificados de saldo (vinculados a la obligación)
create table public.balance_certificates (
  id uuid primary key default gen_random_uuid(),
  debt_id uuid not null references public.debts_to_purchase(id) on delete cascade,
  case_id uuid not null references public.credit_cases(id) on delete cascade,
  financial_entity_id uuid references public.financial_entities(id) on delete set null,
  certificate_document_id uuid references public.documents(id) on delete set null,
  certified_amount numeric(14,2),
  issue_date date,
  expiry_date date,
  status certificate_status not null default 'pendiente',
  responsible_id uuid references public.profiles(id) on delete set null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_certs_updated before update on public.balance_certificates
  for each row execute function public.set_updated_at();
create index idx_certs_case on public.balance_certificates(case_id);
create index idx_certs_debt on public.balance_certificates(debt_id);
create index idx_certs_expiry on public.balance_certificates(expiry_date) where expiry_date is not null;
