-- Helper: notificar a todos los perfiles activos de un rol
create or replace function public.notify_role(p_role user_role, p_title text, p_body text, p_etype text, p_eid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications(recipient_id, type, title, body, related_entity_type, related_entity_id)
  select id, 'info', p_title, p_body, p_etype, p_eid
  from public.profiles where role = p_role and active;
end; $$;

-- 1) Documento pendiente o rechazado => crear tarea
create or replace function public.fn_doc_task()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_advisor uuid;
begin
  if (tg_op = 'INSERT' and new.status = 'pendiente') or
     (tg_op = 'UPDATE' and new.status = 'rechazado' and old.status is distinct from 'rechazado') then
    select assigned_advisor into v_advisor from public.credit_cases where id = new.case_id;
    insert into public.tasks(title, description, client_id, case_id, assigned_to, priority, status, is_auto, due_date)
    values (
      case when new.status = 'rechazado' then 'Reenviar documento rechazado' else 'Solicitar documento pendiente' end,
      'Documento: ' || coalesce(new.title, new.category::text),
      new.client_id, new.case_id, v_advisor, 'alta', 'abierta', true, (now() + interval '3 days')::date
    );
  end if;
  return new;
end; $$;
create trigger trg_doc_task after insert or update on public.documents
  for each row execute function public.fn_doc_task();

-- 2) Pago de cartera registrado => crear paz y salvo pendiente + tarea
create or replace function public.fn_payment_paz()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_resp uuid;
begin
  if new.status = 'pagado' and (tg_op = 'INSERT' or old.status is distinct from 'pagado') then
    select assigned_advisor into v_resp from public.credit_cases where id = new.case_id;
    insert into public.paz_y_salvos(case_id, debt_id, status, request_date, responsible_id)
    values (new.case_id, new.debt_id, 'pendiente', current_date, v_resp);
    insert into public.tasks(title, description, case_id, assigned_to, priority, status, is_auto, due_date)
    values ('Tramitar paz y salvo', 'Pago de cartera registrado; gestionar paz y salvo.',
            new.case_id, v_resp, 'alta', 'abierta', true, (now() + interval '5 days')::date);
  end if;
  return new;
end; $$;
create trigger trg_payment_paz after insert or update on public.payments
  for each row execute function public.fn_payment_paz();

-- 3) Libranza visada => crear tarea de desembolso + registro de desembolso pendiente
create or replace function public.fn_libranza_disb()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_resp uuid;
begin
  if new.status = 'visada' and (tg_op = 'INSERT' or old.status is distinct from 'visada') then
    select assigned_advisor into v_resp from public.credit_cases where id = new.case_id;
    insert into public.tasks(title, description, case_id, assigned_to, priority, status, is_auto, due_date)
    values ('Gestionar desembolso del remanente', 'Libranza visada; coordinar desembolso.',
            new.case_id, v_resp, 'alta', 'abierta', true, (now() + interval '3 days')::date);
    if not exists (select 1 from public.disbursements where case_id = new.case_id and status = 'pendiente') then
      insert into public.disbursements(case_id, status, responsible_id)
      values (new.case_id, 'pendiente', v_resp);
    end if;
  end if;
  return new;
end; $$;
create trigger trg_libranza_disb after insert or update on public.libranzas
  for each row execute function public.fn_libranza_disb();

-- 4) Ruteo por cambio de estado del caso + seguimiento de no viables
create or replace function public.fn_case_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status in ('informacion_incompleta','documentos_pendientes') then
      perform public.notify_role('coordinator', 'Solicitud de información',
        'Caso ' || new.code || ' requiere completar datos o documentos.', 'case', new.id);
    elsif new.status = 'pendiente_perfilamiento' and new.assigned_analyst is not null then
      insert into public.notifications(recipient_id, type, title, body, related_entity_type, related_entity_id)
      values (new.assigned_analyst, 'info', 'Documentos completos',
              'Caso ' || new.code || ' listo para perfilamiento.', 'case', new.id);
    end if;

    if new.status in ('no_viable','seguimiento_futuro') then
      insert into public.follow_ups(case_id, client_id, reason, condition_description, scheduled_date, status, responsible_id)
      values (new.id, new.client_id, 'otro',
              coalesce(new.rejection_reason, 'Reevaluar cuando cambien las condiciones'),
              (now() + interval '60 days')::date, 'pendiente', coalesce(new.assigned_advisor, new.created_by));
      insert into public.tasks(title, description, case_id, client_id, assigned_to, priority, status, is_auto, due_date)
      values ('Seguimiento de caso no viable',
              'Reevaluar cuando cambien condiciones (tasas, nómina o fin de embargo).',
              new.id, new.client_id, coalesce(new.assigned_advisor, new.created_by), 'media', 'abierta', true,
              (now() + interval '60 days')::date);
    end if;
  end if;
  return new;
end; $$;
create trigger trg_case_status after update of status on public.credit_cases
  for each row execute function public.fn_case_status();

-- 5) Bloqueo: no avanzar a pago de cartera sin certificados vigentes
create or replace function public.fn_case_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_bad int;
begin
  if new.status = 'pago_cartera_tramite' and old.status is distinct from 'pago_cartera_tramite' then
    if not exists (select 1 from public.debts_to_purchase d where d.case_id = new.id) then
      raise exception 'No se puede pasar a pago de cartera: no hay obligaciones registradas en compra de cartera.';
    end if;
    select count(*) into v_bad
    from public.debts_to_purchase d
    where d.case_id = new.id
      and not exists (
        select 1 from public.balance_certificates bc
        where bc.debt_id = d.id
          and bc.status in ('vigente','cargado')
          and (bc.expiry_date is null or bc.expiry_date >= current_date)
      );
    if v_bad > 0 then
      raise exception 'No se puede pasar a pago de cartera: % obligacion(es) sin certificado vigente o con certificado vencido.', v_bad;
    end if;
  end if;
  return new;
end; $$;
create trigger trg_case_guard before update of status on public.credit_cases
  for each row execute function public.fn_case_guard();
