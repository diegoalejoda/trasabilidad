import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { DocStatusBadge } from "@/components/StatusBadge";
import { DownloadButton } from "@/components/documents/DownloadButton";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/format";
import type { DocumentCategory, DocumentStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

const STATUSES: { key: DocumentStatus; label: string }[] = [
  { key: "pendiente", label: "Pendientes" },
  { key: "recibido", label: "Recibidos" },
  { key: "rechazado", label: "Rechazados" },
  { key: "vencido", label: "Vencidos" },
];

export default async function DocumentosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cliente?: string }>;
}) {
  await requireProfile();
  const { status, cliente } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("documents")
    .select("id,title,file_name,category,status,expiry_date,storage_path,created_at,credit_cases(id,code),clients(full_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status as DocumentStatus);
  if (cliente) query = query.eq("client_id", cliente);

  const { data: docs } = await query;

  return (
    <div>
      <PageHeader eyebrow="Gestión documental" title="Documentos" description="Todos los documentos del proceso." />

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/documentos" className={`badge ${!status ? "badge-green" : "badge-dark"}`}>Todos</Link>
        {STATUSES.map((s) => (
          <Link key={s.key} href={`/documentos?status=${s.key}`} className={`badge ${status === s.key ? "badge-green" : "badge-dark"}`}>
            {s.label}
          </Link>
        ))}
      </div>

      {!docs || docs.length === 0 ? (
        <EmptyState title="Sin documentos" description="No hay documentos con este filtro." />
      ) : (
        <Table>
          <THead>
            <tr><Th>Documento</Th><Th>Categoría</Th><Th>Cliente</Th><Th>Caso</Th><Th>Estado</Th><Th>Vence</Th><Th>Archivo</Th></tr>
          </THead>
          <tbody>
            {docs.map((d) => (
              <Tr key={d.id}>
                <Td className="font-bold text-brand-dark">{d.title ?? d.file_name ?? "—"}</Td>
                <Td className="text-brand-text">{DOCUMENT_CATEGORY_LABELS[d.category as DocumentCategory]}</Td>
                <Td className="text-brand-ink">{(d.clients as { full_name: string } | null)?.full_name ?? "—"}</Td>
                <Td>
                  {(d.credit_cases as { id: string; code: string } | null) ? (
                    <Link href={`/casos/${(d.credit_cases as { id: string }).id}/documentos`} className="font-bold text-brand-greenDark hover:underline">
                      {(d.credit_cases as { code: string }).code}
                    </Link>
                  ) : "—"}
                </Td>
                <Td><DocStatusBadge status={d.status} /></Td>
                <Td className="text-brand-text">{d.expiry_date ? formatDate(d.expiry_date) : "—"}</Td>
                <Td>{d.storage_path ? <DownloadButton documentId={d.id} /> : <span className="text-xs text-brand-text">—</span>}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
