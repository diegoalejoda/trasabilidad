import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AuditTimeline } from "@/components/AuditTimeline";

export const dynamic = "force-dynamic";

export default async function CaseAuditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"]);
  const supabase = await createClient();

  const [{ data: caseLogs }, { data: childNew }, { data: childOld }] = await Promise.all([
    supabase.from("audit_logs").select("id,action,table_name,created_at,actor_id").eq("table_name", "credit_cases").eq("record_id", id),
    supabase.from("audit_logs").select("id,action,table_name,created_at,actor_id").eq("new_data->>case_id", id),
    supabase.from("audit_logs").select("id,action,table_name,created_at,actor_id").eq("old_data->>case_id", id),
  ]);

  const byId = new Map<number, NonNullable<typeof caseLogs>[number]>();
  [...(caseLogs ?? []), ...(childNew ?? []), ...(childOld ?? [])].forEach((r) => byId.set(r.id, r));
  const rows = Array.from(byId.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  const actorIds = Array.from(new Set(rows.map((r) => r.actor_id).filter(Boolean) as string[]));
  const actors = new Map<string, string>();
  if (actorIds.length) {
    const { data: profs } = await supabase.from("profiles").select("id,full_name").in("id", actorIds);
    (profs ?? []).forEach((p) => actors.set(p.id, p.full_name));
  }

  return (
    <Card>
      <CardHeader title="Auditoría del caso" subtitle="Cambios registrados en este caso y sus registros." />
      <CardBody>
        <AuditTimeline rows={rows} actors={actors} />
      </CardBody>
    </Card>
  );
}
