-- Los helpers de RLS solo los usa el rol authenticated (políticas "to authenticated").
-- Se reserva EXECUTE a anon para no exponerlos vía API sin autenticación.
revoke execute on function public.auth_role() from anon;
revoke execute on function public.is_admin() from anon;
revoke execute on function public.is_staff() from anon;
revoke execute on function public.is_viewer() from anon;
revoke execute on function public.can_read_case(uuid) from anon;
revoke execute on function public.can_edit_case(uuid) from anon;
revoke execute on function public.can_read_client(uuid) from anon;
revoke execute on function public.can_edit_client(uuid) from anon;
