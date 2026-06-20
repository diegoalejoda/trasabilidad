import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { ModalForm } from "@/components/ui/ModalForm";
import { EntityFields } from "@/components/forms/AdminFields";
import { saveEntityAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function EntidadesPage() {
  const supabase = await createClient();
  const { data: entities } = await supabase.from("financial_entities").select("*").order("name");

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nueva entidad</>} title="Nueva entidad financiera" action={saveEntityAction} submitLabel="Guardar">
          <EntityFields />
        </ModalForm>
      </div>
      <Table>
        <THead>
          <tr><Th>Entidad</Th><Th>NIT</Th><Th>Plataforma</Th><Th>Contacto</Th><Th></Th></tr>
        </THead>
        <tbody>
          {(entities ?? []).map((e) => (
            <Tr key={e.id}>
              <Td className="font-bold text-brand-dark">{e.name}</Td>
              <Td className="text-brand-text">{e.nit ?? "—"}</Td>
              <Td className="text-brand-text">{e.platform_name ?? "—"}</Td>
              <Td className="text-brand-text">{e.contact_phone ?? "—"}</Td>
              <Td>
                <ModalForm triggerLabel="Editar" triggerVariant="ghost" triggerSize="sm" title={`Editar ${e.name}`} action={saveEntityAction} submitLabel="Guardar">
                  <EntityFields entity={e} />
                </ModalForm>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
