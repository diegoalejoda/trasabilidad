-- ===== RLS: catálogos y core =====
alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select to authenticated using (true);
create policy profiles_admin_write on public.profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.roles enable row level security;
create policy roles_select on public.roles for select to authenticated using (true);
create policy roles_admin on public.roles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.employers enable row level security;
create policy employers_select on public.employers for select to authenticated using (true);
create policy employers_write on public.employers for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

alter table public.financial_entities enable row level security;
create policy fin_entities_select on public.financial_entities for select to authenticated using (true);
create policy fin_entities_write on public.financial_entities for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

alter table public.clients enable row level security;
create policy clients_select on public.clients for select to authenticated
  using (public.can_read_client(id));
create policy clients_insert on public.clients for insert to authenticated
  with check (public.is_staff() or public.auth_role() = 'advisor');
create policy clients_update on public.clients for update to authenticated
  using (public.can_edit_client(id)) with check (public.can_edit_client(id));
create policy clients_delete on public.clients for delete to authenticated
  using (public.is_admin());

alter table public.credit_cases enable row level security;
create policy cases_select on public.credit_cases for select to authenticated
  using (public.can_read_case(id));
create policy cases_insert on public.credit_cases for insert to authenticated
  with check (public.is_staff() or public.auth_role() = 'advisor');
create policy cases_update on public.credit_cases for update to authenticated
  using (public.can_edit_case(id)) with check (public.can_edit_case(id));
create policy cases_delete on public.credit_cases for delete to authenticated
  using (public.is_admin());

alter table public.documents enable row level security;
create policy documents_select on public.documents for select to authenticated using (
  public.is_staff() or public.is_viewer()
  or (case_id is not null and public.can_read_case(case_id))
  or (case_id is null and client_id is not null and public.can_read_client(client_id))
);
create policy documents_insert on public.documents for insert to authenticated with check (
  public.is_staff()
  or (case_id is not null and public.can_edit_case(case_id))
  or (client_id is not null and public.can_edit_client(client_id))
);
create policy documents_update on public.documents for update to authenticated
  using (public.is_staff() or (case_id is not null and public.can_edit_case(case_id)))
  with check (public.is_staff() or (case_id is not null and public.can_edit_case(case_id)));
create policy documents_delete on public.documents for delete to authenticated
  using (public.is_staff() or (case_id is not null and public.can_edit_case(case_id)));
