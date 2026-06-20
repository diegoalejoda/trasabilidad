import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, GitBranch } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, canCreate } from "@/lib/auth";
import { Tabs } from "@/components/ui/Tabs";
import { Avatar } from "@/components/ui/Avatar";
import { CaseStatusBadge } from "@/components/StatusBadge";
import { ModalForm } from "@/components/ui/ModalForm";
import { StatusFields } from "@/components/forms/StatusFields";
import { changeStatusForm } from "@/actions/cases";

export const dynamic = "force-dynamic";

export default async function CaseLayout({
  params,
  children,
}: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  const { id } = await params;
  const { profile } = await requireProfile();
  const supabase = await createClient();

  const { data: c } = await supabase
    .from("credit_cases")
    .select("id,code,status,clients(id,full_name)")
    .eq("id", id)
    .maybeSingle();

  if (!c) notFound();
  const client = c.clients as { id: string; full_name: string } | null;

  const tabs = [
    { href: `/casos/${id}`, label: "Resumen", exact: true },
    { href: `/casos/${id}/analisis`, label: "Análisis y oferta" },
    { href: `/casos/${id}/cartera`, label: "Compra de cartera" },
    { href: `/casos/${id}/cierre`, label: "Libranza y desembolso" },
    { href: `/casos/${id}/documentos`, label: "Documentos" },
    { href: `/casos/${id}/actividad`, label: "Tareas y comunicaciones" },
    ...(profile.role === "admin"
      ? [{ href: `/casos/${id}/auditoria`, label: "Auditoría" }]
      : []),
  ];

  return (
    <div>
      <Link href="/casos" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-brand-text hover:text-brand-green">
        <ArrowLeft className="h-4 w-4" /> Casos
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={client?.full_name} className="h-12 w-12" />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-brand-dark">{c.code}</h1>
              <CaseStatusBadge status={c.status} />
            </div>
            {client ? (
              <Link href={`/clientes/${client.id}`} className="text-sm text-brand-text hover:text-brand-green">
                {client.full_name}
              </Link>
            ) : null}
          </div>
        </div>
        {canCreate(profile.role) ? (
          <ModalForm
            triggerLabel={<><GitBranch className="h-4 w-4" /> Cambiar estado</>}
            triggerVariant="secondary"
            title="Cambiar estado del caso"
            action={changeStatusForm}
            submitLabel="Actualizar estado"
          >
            <StatusFields caseId={id} current={c.status} />
          </ModalForm>
        ) : null}
      </div>

      <Tabs items={tabs} />
      {children}
    </div>
  );
}
