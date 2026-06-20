import Link from "next/link";
import { FolderPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { CaseStatusBadge } from "@/components/StatusBadge";
import { CaseFormFields } from "@/components/forms/CaseFormFields";
import { createCaseAction } from "@/actions/cases";
import { CASE_STATUS_META, CASE_STATUS_ORDER } from "@/lib/constants";
import { formatCOP, formatDate } from "@/lib/utils/format";
import type { CaseStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function CasosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { profile } = await requireProfile();
  const { status } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("credit_cases")
    .select(
      "id,code,status,requested_amount,created_at,clients(full_name),advisor:profiles!credit_cases_assigned_advisor_fkey(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status as CaseStatus);

  const [{ data: cases }, { data: clients }, { data: advisors }, { data: analysts }, { data: entities }] =
    await Promise.all([
      query,
      supabase.from("clients").select("id,full_name").order("full_name"),
      supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "coordinator", "advisor"]).order("full_name"),
      supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "analyst"]).order("full_name"),
      supabase.from("financial_entities").select("id,name").eq("active", true).order("name"),
    ]);

  return (
    <div>
      <PageHeader
        eyebrow="Originación"
        title="Casos de crédito"
        description="Todos los casos del proceso de libranza."
        actions={
          canCreate(profile.role) ? (
            <ModalForm
              triggerLabel={<><FolderPlus className="h-4 w-4" /> Nuevo caso</>}
              title="Crear caso de crédito"
              action={createCaseAction}
              submitLabel="Crear caso"
            >
              <CaseFormFields clients={clients ?? []} advisors={advisors ?? []} analysts={analysts ?? []} entities={entities ?? []} />
            </ModalForm>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/casos" className={`badge ${!status ? "badge-green" : "badge-dark"}`}>Todos</Link>
        {CASE_STATUS_ORDER.map((s) => (
          <Link key={s} href={`/casos?status=${s}`} className={`badge ${status === s ? "badge-green" : "badge-dark"}`}>
            {CASE_STATUS_META[s].label}
          </Link>
        ))}
      </div>

      {!cases || cases.length === 0 ? (
        <EmptyState title="Sin casos" description="No hay casos con este filtro." />
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Código</Th>
              <Th>Cliente</Th>
              <Th>Estado</Th>
              <Th>Monto</Th>
              <Th>Asesor</Th>
              <Th>Creado</Th>
            </tr>
          </THead>
          <tbody>
            {cases.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <Link href={`/casos/${c.id}`} className="font-bold text-brand-dark hover:text-brand-green">
                    {c.code}
                  </Link>
                </Td>
                <Td className="text-brand-ink">{(c.clients as { full_name: string } | null)?.full_name ?? "—"}</Td>
                <Td><CaseStatusBadge status={c.status} /></Td>
                <Td>{formatCOP(c.requested_amount)}</Td>
                <Td className="text-brand-text">{(c.advisor as { full_name: string } | null)?.full_name ?? "—"}</Td>
                <Td className="text-brand-text">{formatDate(c.created_at)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
