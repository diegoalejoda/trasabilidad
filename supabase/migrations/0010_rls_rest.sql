-- ===== Tablas de análisis: escritura solo analista/admin =====
alter table public.pre_analyses enable row level security;
create policy preanalyses_select on public.pre_analyses for select to authenticated using (public.can_read_case(case_id));
create policy preanalyses_write on public.pre_analyses for all to authenticated
  using ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id))
  with check ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id));

alter table public.risk_profiles enable row level security;
create policy riskprofiles_select on public.risk_profiles for select to authenticated using (public.can_read_case(case_id));
create policy riskprofiles_write on public.risk_profiles for all to authenticated
  using ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id))
  with check ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id));

alter table public.offers enable row level security;
create policy offers_select on public.offers for select to authenticated using (public.can_read_case(case_id));
create policy offers_write on public.offers for all to authenticated
  using ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id))
  with check ((public.is_admin() or public.auth_role() = 'analyst') and public.can_read_case(case_id));

-- ===== Compra de cartera / operaciones: escritura staff + asesor dueño =====
alter table public.debts_to_purchase enable row level security;
create policy debts_select on public.debts_to_purchase for select to authenticated using (public.can_read_case(case_id));
create policy debts_write on public.debts_to_purchase for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

alter table public.balance_certificates enable row level security;
create policy certs_select on public.balance_certificates for select to authenticated using (public.can_read_case(case_id));
create policy certs_write on public.balance_certificates for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

alter table public.payments enable row level security;
create policy payments_select on public.payments for select to authenticated using (public.can_read_case(case_id));
create policy payments_write on public.payments for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

alter table public.paz_y_salvos enable row level security;
create policy paz_select on public.paz_y_salvos for select to authenticated using (public.can_read_case(case_id));
create policy paz_write on public.paz_y_salvos for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

alter table public.libranzas enable row level security;
create policy libranzas_select on public.libranzas for select to authenticated using (public.can_read_case(case_id));
create policy libranzas_write on public.libranzas for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

alter table public.disbursements enable row level security;
create policy disbursements_select on public.disbursements for select to authenticated using (public.can_read_case(case_id));
create policy disbursements_write on public.disbursements for all to authenticated
  using (public.can_edit_case(case_id)) with check (public.can_edit_case(case_id));

-- ===== Colaboración =====
alter table public.tasks enable row level security;
create policy tasks_select on public.tasks for select to authenticated using (
  public.is_staff() or public.is_viewer()
  or assigned_to = (select auth.uid()) or created_by = (select auth.uid())
  or (case_id is not null and public.can_read_case(case_id))
);
create policy tasks_insert on public.tasks for insert to authenticated
  with check (public.is_staff() or public.auth_role() = 'advisor');
create policy tasks_update on public.tasks for update to authenticated
  using (public.is_staff() or assigned_to = (select auth.uid()) or created_by = (select auth.uid()))
  with check (public.is_staff() or assigned_to = (select auth.uid()) or created_by = (select auth.uid()));
create policy tasks_delete on public.tasks for delete to authenticated
  using (public.is_admin() or created_by = (select auth.uid()));

alter table public.communications enable row level security;
create policy comms_select on public.communications for select to authenticated using (
  public.is_staff() or public.is_viewer() or responsible_id = (select auth.uid())
  or (case_id is not null and public.can_read_case(case_id))
  or (client_id is not null and public.can_read_client(client_id))
);
create policy comms_insert on public.communications for insert to authenticated
  with check (public.is_staff() or public.auth_role() = 'advisor');
create policy comms_update on public.communications for update to authenticated
  using (public.is_staff() or responsible_id = (select auth.uid()))
  with check (public.is_staff() or responsible_id = (select auth.uid()));
create policy comms_delete on public.communications for delete to authenticated
  using (public.is_admin() or responsible_id = (select auth.uid()));

alter table public.notes enable row level security;
create policy notes_select on public.notes for select to authenticated
  using (public.is_staff() or public.is_viewer() or created_by = (select auth.uid()));
create policy notes_insert on public.notes for insert to authenticated
  with check (not public.is_viewer());
create policy notes_update on public.notes for update to authenticated
  using (public.is_admin() or created_by = (select auth.uid()))
  with check (public.is_admin() or created_by = (select auth.uid()));
create policy notes_delete on public.notes for delete to authenticated
  using (public.is_admin() or created_by = (select auth.uid()));

alter table public.follow_ups enable row level security;
create policy followups_select on public.follow_ups for select to authenticated using (
  public.is_staff() or public.is_viewer() or responsible_id = (select auth.uid())
  or (case_id is not null and public.can_read_case(case_id))
);
create policy followups_write on public.follow_ups for all to authenticated
  using (public.is_staff() or responsible_id = (select auth.uid()))
  with check (public.is_staff() or responsible_id = (select auth.uid()));

alter table public.notifications enable row level security;
create policy notif_select on public.notifications for select to authenticated
  using (recipient_id = (select auth.uid()));
create policy notif_update on public.notifications for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));
create policy notif_admin on public.notifications for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.audit_logs enable row level security;
create policy audit_select on public.audit_logs for select to authenticated using (public.is_admin());
