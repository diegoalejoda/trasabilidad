-- Alta de perfil automática al crear usuario en auth.users
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'viewer')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers de permisos (SECURITY DEFINER para leer el rol sin recursión de RLS)
create or replace function public.auth_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()) = 'admin', false);
$$;

create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()) in ('admin','coordinator','analyst'), false);
$$;

create or replace function public.is_viewer() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()) = 'viewer', false);
$$;

create or replace function public.can_read_client(p_client uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff() or public.is_viewer() or exists (
    select 1 from public.clients c
    where c.id = p_client and (c.assigned_to = auth.uid() or c.created_by = auth.uid())
  );
$$;

create or replace function public.can_edit_client(p_client uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff() or exists (
    select 1 from public.clients c
    where c.id = p_client and (c.assigned_to = auth.uid() or c.created_by = auth.uid())
  );
$$;

create or replace function public.can_read_case(p_case uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff() or public.is_viewer() or exists (
    select 1 from public.credit_cases c
    join public.clients cl on cl.id = c.client_id
    where c.id = p_case and (
      c.assigned_advisor = auth.uid() or c.created_by = auth.uid() or cl.assigned_to = auth.uid()
    )
  );
$$;

create or replace function public.can_edit_case(p_case uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff() or exists (
    select 1 from public.credit_cases c
    join public.clients cl on cl.id = c.client_id
    where c.id = p_case and (
      c.assigned_advisor = auth.uid() or c.created_by = auth.uid() or cl.assigned_to = auth.uid()
    )
  );
$$;

-- Trigger genérico de auditoría
create or replace function public.fn_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'DELETE') then
    insert into public.audit_logs(actor_id, action, table_name, record_id, old_data, new_data)
    values (auth.uid(), tg_op, tg_table_name, old.id::text, to_jsonb(old), null);
    return old;
  elsif (tg_op = 'UPDATE') then
    insert into public.audit_logs(actor_id, action, table_name, record_id, old_data, new_data)
    values (auth.uid(), tg_op, tg_table_name, new.id::text, to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.audit_logs(actor_id, action, table_name, record_id, old_data, new_data)
    values (auth.uid(), tg_op, tg_table_name, new.id::text, null, to_jsonb(new));
    return new;
  end if;
end; $$;

-- Conectar auditoría a las tablas clave del proceso
do $$
declare t text;
begin
  foreach t in array array[
    'clients','credit_cases','pre_analyses','risk_profiles','offers','debts_to_purchase',
    'balance_certificates','documents','payments','paz_y_salvos','libranzas','disbursements',
    'tasks','follow_ups'
  ] loop
    execute format(
      'create trigger trg_audit_%1$s after insert or update or delete on public.%1$s
         for each row execute function public.fn_audit();', t);
  end loop;
end $$;
