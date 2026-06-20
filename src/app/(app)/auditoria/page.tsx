import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { AuditTimeline } from "@/components/AuditTimeline";

export const dynamic = "force-dynamic";

export default async function AuditoriaPage() {
  await requireRole(["admin"]);
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("audit_logs")
    .select("id,action,table_name,created_at,actor_id")
    .order("created_at", { ascending: false })
    .limit(150);

  const actorIds = Array.from(
    new Set((rows ?? []).map((r) => r.actor_id).filter(Boolean) as string[]),
  );
  const actors = new Map<string, string>();
  if (actorIds.length) {
    const { data: profs } = await supabase.from("profiles").select("id,full_name").in("id", actorIds);
    (profs ?? []).forEach((p) => actors.set(p.id, p.full_name));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Seguridad"
        title="Auditoría"
        description="Registro cronológico de cambios importantes en el sistema."
      />
      <Card>
        <CardBody>
          <AuditTimeline rows={rows ?? []} actors={actors} />
        </CardBody>
      </Card>
    </div>
  );
}
