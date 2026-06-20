-- Gestión documental (archivos privados en Supabase Storage)
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  case_id uuid references public.credit_cases(id) on delete cascade,
  category document_category not null default 'otro',
  status document_status not null default 'pendiente',
  title text,
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  expiry_date date,
  observation text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  uploaded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_documents_updated before update on public.documents
  for each row execute function public.set_updated_at();
create index idx_documents_case on public.documents(case_id);
create index idx_documents_client on public.documents(client_id);
create index idx_documents_status on public.documents(status);
create index idx_documents_expiry on public.documents(expiry_date) where expiry_date is not null;
