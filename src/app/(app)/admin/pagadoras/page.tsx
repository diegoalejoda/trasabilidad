import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { ModalForm } from "@/components/ui/ModalForm";
import { EmployerFields } from "@/components/forms/AdminFields";
import { saveEmployerAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function PagadorasPage() {
  const supabase = await createClient();
  const { data: employers } = await supabase.from("employers").select("*").order("name");

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <ModalForm triggerLabel={<><Plus className="h-4 w-4" /> Nueva pagaduría</>} title="Nueva pagaduría / entidad pagadora" action={saveEmployerAction} submitLabel="Guardar">
          <EmployerFields />
        </ModalForm>
      </div>
      <Table>
        <THead>
          <tr><Th>Pagaduría</Th><Th>NIT</Th><Th>Tipo</Th><Th>Día de pago</Th><Th></Th></tr>
        </THead>
        <tbody>
          {(employers ?? []).map((e) => (
            <Tr key={e.id}>
              <Td className="font-bold text-brand-dark">{e.name}</Td>
              <Td className="text-brand-text">{e.nit ?? "—"}</Td>
              <Td className="text-brand-text">{e.type ?? "—"}</Td>
              <Td className="text-brand-text">{e.payment_day ?? "—"}</Td>
              <Td>
                <ModalForm triggerLabel="Editar" triggerVariant="ghost" triggerSize="sm" title={`Editar ${e.name}`} action={saveEmployerAction} submitLabel="Guardar">
                  <EmployerFields employer={e} />
                </ModalForm>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
