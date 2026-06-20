import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { CaseStatusBadge } from "@/components/StatusBadge";
import { CASE_STATUS_META, CASE_STATUS_ORDER } from "@/lib/constants";
import { formatCOP, formatDate, daysUntil } from "@/lib/utils/format";
import {
  FolderKanban,
  CheckCircle2,
  TrendingUp,
  FileWarning,
  CalendarClock,
  Banknote,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import type { CaseStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { profile } = await requireProfile();
  const supabase = await createClient();

  const [
    byStatusRes,
    docsPendRes,
    totalCasesRes,
    disbursedRes,
    nearDisbRes,
    pendingCertsRes,
    overdueRes,
    followupsRes,
  ] = await Promise.all([
    supabase.from("v_cases_by_status").select("status,total"),
    supabase
      .from("documents")
      .select("*", { count: "exact", head: true })
      .eq("status", "pendiente"),
    supabase.from("credit_cases").select("*", { count: "exact", head: true }),
    supabase
      .from("credit_cases")
      .select("*", { count: "exact", head: true })
      .eq("status", "desembolso_realizado"),
    supabase
      .from("credit_cases")
      .select("id,code,status,requested_amount,clients(full_name)")
      .in("status", ["libranza_tramite", "pendiente_visacion"])
      .limit(6),
    supabase
      .from("v_pending_certificates")
      .select("id,case_code,client_name,expiry_date,status")
      .limit(6),
    supabase
      .from("v_overdue_tasks")
      .select("id,title,due_date,assignee_name,case_code")
      .limit(6),
    supabase
      .from("follow_ups")
      .select("id,scheduled_date,condition_description,credit_cases(code),clients(full_name)")
      .eq("status", "pendiente")
      .order("scheduled_date", { ascending: true })
      .limit(6),
  ]);

  const statusMap = new Map<CaseStatus, number>();
  (byStatusRes.data ?? []).forEach((r) =>
    statusMap.set(r.status as CaseStatus, r.total ?? 0),
  );
  const totalCases = totalCasesRes.count ?? 0;
  const disbursed = disbursedRes.count ?? 0;
  const docsPend = docsPendRes.count ?? 0;
  const conversion =
    totalCases > 0 ? Math.round((disbursed / totalCases) * 100) : 0;
  const maxStatus = Math.max(1, ...Array.from(statusMap.values()));

  const toneFor = (badge: string) =>
    badge === "green"
      ? "bg-brand-green"
      : badge === "yellow"
        ? "bg-brand-yellow"
        : badge === "red"
          ? "bg-[#E0653A]"
          : badge === "blue"
            ? "bg-brand-blueGray"
            : "bg-brand-dark";

  return (
    <div>
      <PageHeader
        eyebrow={`Hola, ${profile.full_name.split(" ")[0]}`}
        title="Panel de control"
        description="Resumen del proceso de originación de crédito de libranza."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Casos activos" value={totalCases} icon={FolderKanban} href="/casos" />
        <Stat
          label="Desembolsados"
          value={disbursed}
          icon={CheckCircle2}
          tone="green"
          href="/casos?status=desembolso_realizado"
        />
        <Stat
          label="Conversión a desembolso"
          value={`${conversion}%`}
          icon={TrendingUp}
          tone="blue"
        />
        <Stat
          label="Documentos pendientes"
          value={docsPend}
          icon={FileWarning}
          tone="yellow"
          href="/documentos?status=pendiente"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Distribución por estado */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Casos por estado"
            subtitle="Distribución del pipeline"
          />
          <CardBody className="space-y-2.5">
            {CASE_STATUS_ORDER.filter((s) => (statusMap.get(s) ?? 0) > 0).length ===
            0 ? (
              <EmptyState description="Aún no hay casos registrados." />
            ) : (
              CASE_STATUS_ORDER.map((s) => {
                const count = statusMap.get(s) ?? 0;
                if (count === 0) return null;
                const meta = CASE_STATUS_META[s];
                return (
                  <Link
                    key={s}
                    href={`/casos?status=${s}`}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="w-52 shrink-0 truncate text-brand-text">
                      {meta.label}
                    </span>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-brand-light">
                      <span
                        className={`block h-full rounded-full ${toneFor(meta.badge)}`}
                        style={{ width: `${(count / maxStatus) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 text-right font-bold text-brand-dark">
                      {count}
                    </span>
                  </Link>
                );
              })
            )}
          </CardBody>
        </Card>

        {/* Próximos a desembolsar */}
        <Card>
          <CardHeader title="Próximos a desembolsar" />
          <CardBody className="space-y-3">
            {(nearDisbRes.data ?? []).length === 0 ? (
              <EmptyState description="Sin casos en visación/libranza." />
            ) : (
              (nearDisbRes.data ?? []).map((c) => (
                <Link
                  key={c.id}
                  href={`/casos/${c.id}`}
                  className="flex items-center justify-between gap-2 rounded-brand-sm border border-brand-light p-3 hover:bg-brand-light/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-dark">
                      {(c.clients as { full_name: string } | null)?.full_name ??
                        c.code}
                    </p>
                    <p className="text-xs text-brand-text">{c.code}</p>
                  </div>
                  <Banknote className="h-4 w-4 shrink-0 text-brand-green" />
                </Link>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AlertList
          title="Certificados próximos a vencer"
          icon={<CalendarClock className="h-4 w-4 text-[#956400]" />}
          href="/reportes"
          empty="Sin certificados por vencer."
          items={(pendingCertsRes.data ?? []).map((c, i) => ({
            id: c.id ?? i,
            primary: c.client_name ?? c.case_code ?? "—",
            secondary:
              c.expiry_date != null
                ? `Vence ${formatDate(c.expiry_date)} (${daysUntil(c.expiry_date)} días)`
                : "Pendiente de cargue",
          }))}
        />
        <AlertList
          title="Tareas vencidas"
          icon={<AlertTriangle className="h-4 w-4 text-[#9F2F2D]" />}
          href="/tareas"
          empty="Sin tareas vencidas."
          items={(overdueRes.data ?? []).map((t, i) => ({
            id: t.id ?? i,
            primary: t.title ?? "Tarea",
            secondary: `${t.assignee_name ?? "Sin responsable"} · vencía ${formatDate(t.due_date)}`,
          }))}
        />
        <AlertList
          title="Seguimientos (no viables)"
          icon={<RotateCcw className="h-4 w-4 text-brand-greenDark" />}
          href="/casos?status=no_viable"
          empty="Sin seguimientos pendientes."
          items={(followupsRes.data ?? []).map((f) => ({
            id: f.id,
            primary:
              (f.clients as { full_name: string } | null)?.full_name ??
              (f.credit_cases as { code: string } | null)?.code ??
              "Seguimiento",
            secondary: `Programado ${formatDate(f.scheduled_date)}`,
          }))}
        />
      </div>
    </div>
  );
}

function AlertList({
  title,
  icon,
  href,
  items,
  empty,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
  items: { id: string | number; primary: string; secondary: string }[];
  empty: string;
}) {
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            {icon}
            {title}
          </span>
        }
        action={
          <Link href={href} className="text-xs font-bold text-brand-greenDark hover:underline">
            Ver
          </Link>
        }
      />
      <CardBody className="space-y-2">
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-brand-text">{empty}</p>
        ) : (
          items.map((it) => (
            <div key={it.id} className="rounded-brand-sm border border-brand-light p-2.5">
              <p className="text-sm font-bold text-brand-dark">{it.primary}</p>
              <p className="text-xs text-brand-text">{it.secondary}</p>
            </div>
          ))
        )}
      </CardBody>
    </Card>
  );
}
