import Link from "next/link";
import { Search, Plus, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ModalForm } from "@/components/ui/ModalForm";
import { ClientFormFields } from "@/components/forms/ClientFormFields";
import { createClientAction } from "@/actions/clients";
import { formatCOP } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { profile } = await requireProfile();
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("clients")
    .select(
      "id,full_name,document_type,document_number,phone,income,employment_type,employers(name),assigned:profiles!clients_assigned_to_fkey(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (q && q.trim()) {
    query = query.or(`full_name.ilike.%${q}%,document_number.ilike.%${q}%`);
  }

  const [{ data: clients }, { data: employers }, { data: advisors }] =
    await Promise.all([
      query,
      supabase.from("employers").select("id,name").eq("active", true).order("name"),
      supabase
        .from("profiles")
        .select("id,full_name")
        .eq("active", true)
        .in("role", ["admin", "coordinator", "advisor", "analyst"])
        .order("full_name"),
    ]);

  return (
    <div>
      <PageHeader
        eyebrow="Base de datos"
        title="Clientes"
        description="Clientes y prospectos del proceso de crédito."
        actions={
          canCreate(profile.role) ? (
            <ModalForm
              triggerLabel={
                <>
                  <UserPlus className="h-4 w-4" /> Nuevo cliente
                </>
              }
              title="Registrar cliente"
              wide
              action={createClientAction}
              submitLabel="Crear cliente"
            >
              <ClientFormFields
                employers={employers ?? []}
                advisors={advisors ?? []}
              />
            </ModalForm>
          ) : undefined
        }
      />

      <form className="mb-4 flex max-w-md items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text" />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar por nombre o documento…"
            className="input pl-9"
          />
        </div>
        <button className="btn btn-secondary btn-sm" type="submit">
          Buscar
        </button>
      </form>

      {!clients || clients.length === 0 ? (
        <EmptyState
          title="Sin clientes"
          description={q ? "No hay coincidencias con tu búsqueda." : "Registra el primer cliente."}
        />
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Cliente</Th>
              <Th>Documento</Th>
              <Th>Pagaduría</Th>
              <Th>Ingresos</Th>
              <Th>Responsable</Th>
            </tr>
          </THead>
          <tbody>
            {clients.map((c) => {
              const employer = c.employers as { name: string } | null;
              const assigned = c.assigned as { full_name: string } | null;
              return (
                <Tr key={c.id}>
                  <Td>
                    <Link
                      href={`/clientes/${c.id}`}
                      className="flex items-center gap-3 font-bold text-brand-dark hover:text-brand-green"
                    >
                      <Avatar name={c.full_name} />
                      <span>
                        {c.full_name}
                        {c.employment_type ? (
                          <span className="block text-xs font-normal text-brand-text">
                            {c.employment_type.replace("_", " ")}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </Td>
                  <Td className="text-brand-text">
                    {c.document_type} {c.document_number}
                  </Td>
                  <Td>
                    {employer ? (
                      <Badge tone="blue">{employer.name}</Badge>
                    ) : (
                      <span className="text-brand-text">—</span>
                    )}
                  </Td>
                  <Td>{formatCOP(c.income)}</Td>
                  <Td className="text-brand-text">{assigned?.full_name ?? "—"}</Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
}
