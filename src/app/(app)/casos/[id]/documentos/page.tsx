import { Upload, FilePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Table, THead, Th, Tr, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { DocStatusBadge } from "@/components/StatusBadge";
import { DownloadButton } from "@/components/documents/DownloadButton";
import { DocumentUploadFields } from "@/components/forms/ProcessFields";
import { uploadDocumentAction, requestDocumentAction, setDocumentStatusForm } from "@/actions/documents";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/format";
import type { DocumentCategory } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function CaseDocsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const canWrite = canCreate(profile.role);
  const path = `/casos/${id}/documentos`;

  const { data: c } = await supabase.from("credit_cases").select("client_id").eq("id", id).maybeSingle();
  const { data: docs } = await supabase
    .from("documents")
    .select("*")
    .eq("case_id", id)
    .order("created_at", { ascending: false });

  const setStatus = setDocumentStatusForm;

  return (
    <Card>
      <CardHeader
        title="Documentos del caso"
        action={
          canWrite ? (
            <div className="flex gap-2">
              <ModalForm triggerLabel={<><FilePlus className="h-4 w-4" /> Solicitar</>} triggerVariant="ghost" triggerSize="sm" title="Solicitar documento (pendiente)" action={requestDocumentAction} submitLabel="Solicitar">
                <DocumentUploadFields caseId={id} clientId={c?.client_id ?? undefined} path={path} withFile={false} />
              </ModalForm>
              <ModalForm triggerLabel={<><Upload className="h-4 w-4" /> Cargar</>} triggerVariant="secondary" triggerSize="sm" title="Cargar documento" action={uploadDocumentAction} submitLabel="Subir archivo">
                <DocumentUploadFields caseId={id} clientId={c?.client_id ?? undefined} path={path} />
              </ModalForm>
            </div>
          ) : undefined
        }
      />
      <CardBody>
        {!docs || docs.length === 0 ? (
          <EmptyState description="Sin documentos en este caso." />
        ) : (
          <Table>
            <THead>
              <tr><Th>Documento</Th><Th>Categoría</Th><Th>Estado</Th><Th>Vence</Th><Th>Archivo</Th>{canWrite ? <Th>Acciones</Th> : null}</tr>
            </THead>
            <tbody>
              {docs.map((d) => (
                <Tr key={d.id}>
                  <Td className="font-bold text-brand-dark">{d.title ?? d.file_name ?? "—"}</Td>
                  <Td className="text-brand-text">{DOCUMENT_CATEGORY_LABELS[d.category as DocumentCategory]}</Td>
                  <Td><DocStatusBadge status={d.status} /></Td>
                  <Td className="text-brand-text">{d.expiry_date ? formatDate(d.expiry_date) : "—"}</Td>
                  <Td>{d.storage_path ? <DownloadButton documentId={d.id} /> : <span className="text-xs text-brand-text">Sin archivo</span>}</Td>
                  {canWrite ? (
                    <Td>
                      <form action={setStatus} className="flex gap-1">
                        <input type="hidden" name="doc_id" value={d.id} />
                        <input type="hidden" name="path" value={path} />
                        <button name="status" value="recibido" className="btn btn-ghost btn-sm" title="Marcar recibido">✓</button>
                        <button name="status" value="rechazado" className="btn btn-ghost btn-sm" title="Rechazar">✕</button>
                      </form>
                    </Td>
                  ) : null}
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </CardBody>
    </Card>
  );
}
