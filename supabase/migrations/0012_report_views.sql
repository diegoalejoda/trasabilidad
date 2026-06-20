-- Vistas de reportes (security_invoker => respetan RLS del usuario)
create or replace view public.v_cases_by_status with (security_invoker = on) as
  select status, count(*)::int as total from public.credit_cases group by status;

create or replace view public.v_cases_by_advisor with (security_invoker = on) as
  select c.assigned_advisor as advisor_id, p.full_name as advisor_name, count(*)::int as total
  from public.credit_cases c
  left join public.profiles p on p.id = c.assigned_advisor
  group by c.assigned_advisor, p.full_name;

create or replace view public.v_cases_by_analyst with (security_invoker = on) as
  select c.assigned_analyst as analyst_id, p.full_name as analyst_name, count(*)::int as total
  from public.credit_cases c
  left join public.profiles p on p.id = c.assigned_analyst
  group by c.assigned_analyst, p.full_name;

create or replace view public.v_disbursements_monthly with (security_invoker = on) as
  select date_trunc('month', coalesce(disbursement_date, created_at::date))::date as month,
         count(*)::int as total,
         coalesce(sum(remnant_amount), 0)::numeric as total_remnant
  from public.disbursements
  where status = 'realizado'
  group by 1 order by 1;

create or replace view public.v_rejection_reasons with (security_invoker = on) as
  select coalesce(nullif(trim(rejection_reason), ''), '(sin motivo)') as reason, count(*)::int as total
  from public.credit_cases
  where status = 'no_viable'
  group by 1 order by 2 desc;

create or replace view public.v_pending_certificates with (security_invoker = on) as
  select bc.id, bc.case_id, bc.debt_id, bc.status, bc.expiry_date, bc.certified_amount,
         c.code as case_code, cl.full_name as client_name
  from public.balance_certificates bc
  join public.credit_cases c on c.id = bc.case_id
  join public.clients cl on cl.id = c.client_id
  where bc.status = 'pendiente'
     or (bc.expiry_date is not null and bc.expiry_date <= current_date + 15);

create or replace view public.v_pending_paz with (security_invoker = on) as
  select pz.id, pz.case_id, pz.status, pz.request_date, pz.received_date,
         c.code as case_code, cl.full_name as client_name
  from public.paz_y_salvos pz
  join public.credit_cases c on c.id = pz.case_id
  join public.clients cl on cl.id = c.client_id
  where pz.status in ('pendiente', 'solicitado');

create or replace view public.v_overdue_tasks with (security_invoker = on) as
  select t.id, t.title, t.due_date, t.priority, t.status, t.assigned_to,
         p.full_name as assignee_name, t.case_id, c.code as case_code
  from public.tasks t
  left join public.profiles p on p.id = t.assigned_to
  left join public.credit_cases c on c.id = t.case_id
  where t.status in ('abierta', 'en_progreso') and t.due_date is not null and t.due_date < current_date;

create or replace view public.v_cycle_time with (security_invoker = on) as
  select c.id as case_id, c.code, c.status,
         round((extract(epoch from (now() - c.created_at)) / 86400.0)::numeric, 1) as age_days,
         d.disbursement_date,
         case when d.disbursement_date is not null
              then (d.disbursement_date - c.created_at::date) end as days_to_disbursement
  from public.credit_cases c
  left join lateral (
    select disbursement_date from public.disbursements dd
    where dd.case_id = c.id and dd.status = 'realizado'
    order by disbursement_date desc nulls last limit 1
  ) d on true;

grant select on
  public.v_cases_by_status, public.v_cases_by_advisor, public.v_cases_by_analyst,
  public.v_disbursements_monthly, public.v_rejection_reasons, public.v_pending_certificates,
  public.v_pending_paz, public.v_overdue_tasks, public.v_cycle_time
to authenticated;
