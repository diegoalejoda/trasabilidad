import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderPlus, Pencil, MessageSquarePlus, StickyNote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { InfoGrid } from "@/components/ui/InfoGrid";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalForm } from "@/components/ui/ModalForm";
import { CaseStatusBadge } from "@/components/StatusBadge";
import { ClientFormFields } from "@/components/forms/ClientFormFields";
import { CaseFormFields } from "@/components/forms/CaseFormFields";
import { CommunicationFields, NoteFields } from "@/components/forms/CommunicationFields";
import { updateClientAction } from "@/actions/clients";
import { createCaseAction } from "@/actions/cases";
import { addCommunicationAction } from "@/actions/communications";
import { addNoteAction } from "@/actions/notes";
import { formatCOP, formatDate, formatDateTime } from "@/lib/utils/format";
import { calcularCapacidad } from "@/lib/utils/finance";
import { COMMUNICATION_TYPE_META } from "@/lib/constants";
import type { CommunicationType } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const path = `/clientes/${id}`;

  const { data: client } = await supabase
    .from("clients")
    .select("*, employers(name), assigned:profiles!clients_assigned_to_fkey(full_name)")
    .eq("id", id)
    .maybeSingle();

  if (!client) notFound();

  const [
    { data: cases },
    { data: documents },
    { data: tasks },
    { data: comms },
    { data: notes },
    { data: employers },
    { data: advisors },
    { data: analysts },
    { data: entities },
  ] = await Promise.all([
    supabase.from("credit_cases").select("id,code,status,requested_amount,created_at").eq("client_id", id).order("created_at", { ascending: false }),
    supabase.from("documents").select("id,title,category,status,created_at").eq("client_id", id).order("created_at", { ascending: false }).limit(10),
    supabase.from("tasks").select("id,title,status,due_date").eq("client_id", id).order("created_at", { ascending: false }).limit(10),
    supabase.from("communications").select("id,type,summary,occurred_at,next_action").eq("client_id", id).order("occurred_at", { ascending: false }).limit(10),
    supabase.from("notes").select("id,body,created_at").eq("entity_type", "client").eq("entity_id", id).order("created_at", { ascending: false }).limit(10),
    supabase.from("employers").select("id,name").eq("active", true).order("name"),
    supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "coordinator", "advisor"]).order("full_name"),
    supabase.from("profiles").select("id,full_name").eq("active", true).in("role", ["admin", "analyst"]).order("full_name"),
    supabase.from("financial_entities").select("id,name").eq("active", true).order("name"),
  ]);

  const capacity = calcularCapacidad(client.income ?? 0, client.current_deductions ?? 0);
  const employer = client.employers as { name: string } | null;
  const assigned = client.assigned as { full_name: string } | null;
  const editable = canCreate(profile.role);

  return (
    <div>
      <Link href="/clientes" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-brand-text hover:text-brand-green">
        <ArrowLeft className="h-4 w-4" /> Clientes
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={client.full_name} className="h-14 w-14 text-lg" />
          <div>
            <h1 className="text-2xl font-black text-brand-dark">{client.full_name}</h1>
            <p className="text-sm text-brand-text">
              {client.document_type} {client.document_number}
              {employer ? ` · ${employer.name}` : ""}
            </p>
          </div>
        </div>
        {editable ? (
          <div className="flex flex-wrap gap-2">
            <ModalForm
              triggerLabel={<><MessageSquarePlus className="h-4 w-4" /> Comunicación</>}
              triggerVariant="secondary"
              title="Registrar comunicación"
              action={addCommunicationAction}
              submitLabel="Registrar"
            >
              <CommunicationFields clientId={id} path={path} />
            </ModalForm>
            <ModalForm
              triggerLabel={<><FolderPlus className="h-4 w-4" /> Nuevo caso</>}
              triggerVariant="secondary"
              title="Crear caso de crédito"
              action={createCaseAction}
              submitLabel="Crear caso"
            >
              <CaseFormFields fixedClientId={id} advisors={advisors ?? []} analysts={analysts ?? []} entities={entities ?? []} />
            </ModalForm>
            <ModalForm
              triggerLabel={<><Pencil className="h-4 w-4" /> Editar</>}
              title="Editar cliente"
              wide
              action={updateClientAction}
              submitLabel="Guardar cambios"
            >
              <ClientFormFields employers={employers ?? []} advisors={advisors ?? []} client={client} />
            </ModalForm>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Información del cliente" />
            <CardBody>
              <InfoGrid
                items={[
                  { label: "Teléfono", value: client.phone ?? "—" },
                  { label: "Correo", value: client.email ?? "—" },
                  { label: "Vinculación", value: client.employment_type?.replace("_", " ") ?? "—" },
                  { label: "Ingresos", value: formatCOP(client.income) },
                  { label: "Descuentos", value: formatCOP(client.current_deductions) },
                  { label: "Capacidad (50%)", value: <span className="text-brand-greenDark">{formatCOP(capacity)}</span> },
                  { label: "Canal", value: client.arrival_channel ?? "—" },
                  { label: "Responsable", value: assigned?.full_name ?? "—" },
                  { label: "Registrado", value: formatDate(client.created_at) },
                ]}
              />
              {client.notes ? (
                <p className="mt-4 rounded-brand-sm bg-brand-light/50 p-3 text-sm text-brand-ink">{client.notes}</p>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Casos de crédito" subtitle={`${cases?.length ?? 0} caso(s)`} />
            <CardBody className="space-y-2">
              {!cases || cases.length === 0 ? (
                <EmptyState description="Este cliente aún no tiene casos." />
              ) : (
                cases.map((c) => (
                  <Link key={c.id} href={`/casos/${c.id}`} className="flex items-center justify-between gap-3 rounded-brand-sm border border-brand-light p-3 hover:bg-brand-light/40">
                    <div>
                      <p className="font-bold text-brand-dark">{c.code}</p>
                      <p className="text-xs text-brand-text">
                        {formatCOP(c.requested_amount)} · {formatDate(c.created_at)}
                      </p>
                    </div>
                    <CaseStatusBadge status={c.status} />
                  </Link>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Comunicaciones" />
            <CardBody className="space-y-3">
              {!comms || comms.length === 0 ? (
                <EmptyState description="Sin comunicaciones registradas." />
              ) : (
                comms.map((m) => (
                  <div key={m.id} className="border-l-2 border-brand-green/40 pl-3">
                    <p className="text-sm text-brand-ink">{m.summary}</p>
                    <p className="text-xs text-brand-text">
                      <Badge tone="blue">{COMMUNICATION_TYPE_META[m.type as CommunicationType].label}</Badge>{" "}
                      {formatDateTime(m.occurred_at)}
                      {m.next_action ? ` · Próx: ${m.next_action}` : ""}
                    </p>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Documentos" action={<Link href={`/documentos?cliente=${id}`} className="text-xs font-bold text-brand-greenDark hover:underline">Ver</Link>} />
            <CardBody className="space-y-2">
              {!documents || documents.length === 0 ? (
                <p className="py-3 text-center text-sm text-brand-text">Sin documentos.</p>
              ) : (
                documents.map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-brand-ink">{d.title ?? d.category}</span>
                    <Badge tone={d.status === "recibido" ? "green" : d.status === "rechazado" ? "red" : "yellow"}>{d.status}</Badge>
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Tareas" />
            <CardBody className="space-y-2">
              {!tasks || tasks.length === 0 ? (
                <p className="py-3 text-center text-sm text-brand-text">Sin tareas.</p>
              ) : (
                tasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-brand-ink">{t.title}</span>
                    <span className="shrink-0 text-xs text-brand-text">{t.due_date ? formatDate(t.due_date) : ""}</span>
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title={<span className="flex items-center gap-2"><StickyNote className="h-4 w-4" /> Notas</span>}
              action={
                editable ? (
                  <ModalForm triggerLabel="Agregar" triggerVariant="ghost" triggerSize="sm" title="Agregar nota" action={addNoteAction} submitLabel="Guardar nota">
                    <NoteFields entityType="client" entityId={id} path={path} />
                  </ModalForm>
                ) : undefined
              }
            />
            <CardBody className="space-y-2">
              {!notes || notes.length === 0 ? (
                <p className="py-3 text-center text-sm text-brand-text">Sin notas.</p>
              ) : (
                notes.map((n) => (
                  <div key={n.id} className="rounded-brand-sm bg-brand-light/50 p-2.5 text-sm">
                    <p className="text-brand-ink">{n.body}</p>
                    <p className="mt-1 text-xs text-brand-text">{formatDate(n.created_at)}</p>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
