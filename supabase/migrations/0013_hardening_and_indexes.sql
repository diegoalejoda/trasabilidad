-- 1) search_path en set_updated_at
alter function public.set_updated_at() set search_path = public;

-- 2) Reservar EXECUTE de funciones de trigger / internas (no deben llamarse vía API)
revoke execute on function public.fn_audit() from anon, authenticated, public;
revoke execute on function public.fn_doc_task() from anon, authenticated, public;
revoke execute on function public.fn_case_status() from anon, authenticated, public;
revoke execute on function public.fn_case_guard() from anon, authenticated, public;
revoke execute on function public.fn_payment_paz() from anon, authenticated, public;
revoke execute on function public.fn_libranza_disb() from anon, authenticated, public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.set_updated_at() from anon, authenticated, public;
revoke execute on function public.notify_role(public.user_role, text, text, text, uuid) from anon, authenticated, public;

-- 3) Índices de cobertura para claves foráneas
create index if not exists idx_certs_cert_doc on public.balance_certificates(certificate_document_id);
create index if not exists idx_certs_entity on public.balance_certificates(financial_entity_id);
create index if not exists idx_certs_responsible on public.balance_certificates(responsible_id);
create index if not exists idx_clients_created_by on public.clients(created_by);
create index if not exists idx_comms_responsible on public.communications(responsible_id);
create index if not exists idx_cases_created_by on public.credit_cases(created_by);
create index if not exists idx_cases_rec_entity on public.credit_cases(recommended_entity_id);
create index if not exists idx_debts_entity on public.debts_to_purchase(current_entity_id);
create index if not exists idx_debts_responsible on public.debts_to_purchase(responsible_id);
create index if not exists idx_disb_responsible on public.disbursements(responsible_id);
create index if not exists idx_disb_support_doc on public.disbursements(support_document_id);
create index if not exists idx_docs_uploaded_by on public.documents(uploaded_by);
create index if not exists idx_followups_case on public.follow_ups(case_id);
create index if not exists idx_followups_client on public.follow_ups(client_id);
create index if not exists idx_followups_created_by on public.follow_ups(created_by);
create index if not exists idx_followups_responsible on public.follow_ups(responsible_id);
create index if not exists idx_libranzas_employer on public.libranzas(employer_id);
create index if not exists idx_libranzas_support_doc on public.libranzas(support_document_id);
create index if not exists idx_notes_created_by on public.notes(created_by);
create index if not exists idx_offers_created_by on public.offers(created_by);
create index if not exists idx_offers_entity on public.offers(financial_entity_id);
create index if not exists idx_payments_responsible on public.payments(responsible_id);
create index if not exists idx_payments_support_doc on public.payments(support_document_id);
create index if not exists idx_paz_debt on public.paz_y_salvos(debt_id);
create index if not exists idx_paz_document on public.paz_y_salvos(document_id);
create index if not exists idx_paz_entity on public.paz_y_salvos(financial_entity_id);
create index if not exists idx_paz_responsible on public.paz_y_salvos(responsible_id);
create index if not exists idx_preanalyses_analyst on public.pre_analyses(analyst_id);
create index if not exists idx_riskprofiles_entity on public.risk_profiles(financial_entity_id);
create index if not exists idx_riskprofiles_responsible on public.risk_profiles(responsible_id);
create index if not exists idx_riskprofiles_support_doc on public.risk_profiles(support_document_id);
create index if not exists idx_tasks_client on public.tasks(client_id);
create index if not exists idx_tasks_created_by on public.tasks(created_by);
