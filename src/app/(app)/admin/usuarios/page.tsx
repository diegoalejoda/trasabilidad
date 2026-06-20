import { createClient } from "@/lib/supabase/server";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { ModalForm } from "@/components/ui/ModalForm";
import { ProfileFields } from "@/components/forms/AdminFields";
import { updateProfileAction } from "@/actions/admin";
import { ROLE_LABELS } from "@/lib/constants";
import type { UserRole } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name");

  return (
    <div>
      <p className="mb-4 rounded-brand-sm bg-brand-light/50 p-3 text-xs text-brand-text">
        Los usuarios se crean al registrarse en Supabase Auth (o desde el panel de Supabase). Aquí
        defines su rol y estado.
      </p>
      <Table>
        <THead>
          <tr><Th>Usuario</Th><Th>Correo</Th><Th>Rol</Th><Th>Estado</Th><Th></Th></tr>
        </THead>
        <tbody>
          {(profiles ?? []).map((p) => (
            <Tr key={p.id}>
              <Td className="font-bold text-brand-dark">{p.full_name}</Td>
              <Td className="text-brand-text">{p.email ?? "—"}</Td>
              <Td><Badge tone="blue">{ROLE_LABELS[p.role as UserRole]}</Badge></Td>
              <Td>{p.active ? <Badge tone="green">Activo</Badge> : <Badge tone="dark">Inactivo</Badge>}</Td>
              <Td>
                <ModalForm triggerLabel="Editar" triggerVariant="ghost" triggerSize="sm" title={`Editar ${p.full_name}`} action={updateProfileAction} submitLabel="Guardar">
                  <ProfileFields profile={p} />
                </ModalForm>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
