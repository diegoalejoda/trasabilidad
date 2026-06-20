import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Stat } from "@/components/ui/Stat";
import { BarReport } from "@/components/charts/ReportCharts";
import { CASE_STATUS_META } from "@/lib/constants";
import { formatCOP } from "@/lib/utils/format";
import { CalendarClock, FileCheck2, Timer, Banknote } from "lucide-react";
import type { CaseStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function ReportesPage() {
  await requireProfile();
  const supabase = await createClient();

  const [byStatus, byAdvisor, byAnalyst, disb, reasons, pendingCerts, pendingPaz, cycle] =
    await Promise.all([
      supabase.from("v_cases_by_status").select("status,total"),
      supabase.from("v_cases_by_advisor").select("advisor_name,total"),
      supabase.from("v_cases_by_analyst").select("analyst_name,total"),
      supabase.from("v_disbursements_monthly").select("month,total,total_remnant"),
      supabase.from("v_rejection_reasons").select("reason,total"),
      supabase.from("v_pending_certificates").select("id"),
      supabase.from("v_pending_paz").select("id"),
      supabase.from("v_cycle_time").select("days_to_disbursement"),
    ]);

  const statusData = (byStatus.data ?? []).map((r) => ({
    name: CASE_STATUS_META[r.status as CaseStatus]?.label ?? (r.status as string),
    value: r.total ?? 0,
  }));
  const advisorData = (byAdvisor.data ?? [])
    .filter((r) => r.advisor_name)
    .map((r) => ({ name: r.advisor_name as string, value: r.total ?? 0 }));
  const analystData = (byAnalyst.data ?? [])
    .filter((r) => r.analyst_name)
    .map((r) => ({ name: r.analyst_name as string, value: r.total ?? 0 }));
  const disbData = (disb.data ?? []).map((r) => ({
    name: new Intl.DateTimeFormat("es-CO", { month: "short", year: "2-digit" }).format(new Date(r.month as string)),
    value: Number(r.total_remnant ?? 0),
  }));
  const reasonData = (reasons.data ?? []).map((r) => ({ name: r.reason as string, value: r.total ?? 0 }));

  const disbursedTotal = (disb.data ?? []).reduce((a, r) => a + Number(r.total_remnant ?? 0), 0);
  const cycleDays = (cycle.data ?? [])
    .map((r) => r.days_to_disbursement)
    .filter((d): d is number => d !== null && d !== undefined);
  const avgCycle = cycleDays.length
    ? Math.round(cycleDays.reduce((a, b) => a + b, 0) / cycleDays.length)
    : null;

  return (
    <div>
      <PageHeader eyebrow="Indicadores" title="Reportes" description="Indicadores comerciales y operativos del proceso." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Remanente desembolsado" value={formatCOP(disbursedTotal)} icon={Banknote} tone="green" />
        <Stat label="Tiempo prom. a desembolso" value={avgCycle !== null ? `${avgCycle} días` : "—"} icon={Timer} tone="blue" />
        <Stat label="Certificados pendientes" value={(pendingCerts.data ?? []).length} icon={CalendarClock} tone="yellow" href="/reportes" />
        <Stat label="Paz y salvos pendientes" value={(pendingPaz.data ?? []).length} icon={FileCheck2} tone="yellow" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Casos por estado" />
          <CardBody><BarReport data={statusData} multicolor /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Desembolsos por mes (remanente)" />
          <CardBody><BarReport data={disbData} money color="#70A63B" /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Casos por asesor" />
          <CardBody><BarReport data={advisorData} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Casos por analista" />
          <CardBody><BarReport data={analystData} color="#BAC6D3" /></CardBody>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title="Motivos frecuentes de rechazo" />
          <CardBody><BarReport data={reasonData} color="#E0653A" /></CardBody>
        </Card>
      </div>
    </div>
  );
}
