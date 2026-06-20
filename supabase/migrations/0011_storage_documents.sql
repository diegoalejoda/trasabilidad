-- Bucket privado para documentos
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

-- Lectura: staff/viewer, o acceso al caso/cliente según la ruta (cases/<id>/.. | clients/<id>/..)
create policy "documents_read" on storage.objects for select to authenticated using (
  bucket_id = 'documents' and (
    public.is_staff() or public.is_viewer()
    or ((storage.foldername(name))[1] = 'cases'   and public.can_read_case(((storage.foldername(name))[2])::uuid))
    or ((storage.foldername(name))[1] = 'clients' and public.can_read_client(((storage.foldername(name))[2])::uuid))
  )
);

create policy "documents_insert" on storage.objects for insert to authenticated with check (
  bucket_id = 'documents' and not public.is_viewer() and (
    public.is_staff()
    or ((storage.foldername(name))[1] = 'cases'   and public.can_edit_case(((storage.foldername(name))[2])::uuid))
    or ((storage.foldername(name))[1] = 'clients' and public.can_edit_client(((storage.foldername(name))[2])::uuid))
  )
);

create policy "documents_update" on storage.objects for update to authenticated using (
  bucket_id = 'documents' and not public.is_viewer() and (
    public.is_staff()
    or ((storage.foldername(name))[1] = 'cases'   and public.can_edit_case(((storage.foldername(name))[2])::uuid))
  )
);

create policy "documents_delete" on storage.objects for delete to authenticated using (
  bucket_id = 'documents' and (
    public.is_staff()
    or ((storage.foldername(name))[1] = 'cases'   and public.can_edit_case(((storage.foldername(name))[2])::uuid))
  )
);
