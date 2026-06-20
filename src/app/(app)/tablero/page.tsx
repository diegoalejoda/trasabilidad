import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { KanbanBoard, type KanbanCase } from "@/components/kanban/KanbanBoard";
import type { CaseStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function TableroPage() {
  await requireProfile();
  const supabase = await createClient();

  const { data } = await supabase
    .from("credit_cases")
    .select("id,code,status,requested_amount,clients(full_name)")
    .order("created_at", { ascending: false })
    .limit(300);

  const initial: KanbanCase[] = (data ?? []).map((c) => ({
    id: c.id,
    code: c.code,
    status: c.status as CaseStatus,
    client_name: (c.clients as { full_name: string } | null)?.full_name ?? "—",
    amount: c.requested_amount,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Pipeline"
        title="Tablero de casos"
        description="Arrastra los casos entre estados. Los cambios se guardan al instante y quedan auditados."
      />
      <KanbanBoard initial={initial} />
    </div>
  );
}
