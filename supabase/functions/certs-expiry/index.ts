// Edge Function: recordatorio de certificados de saldo próximos a vencer.
// Programar con pg_cron / Scheduled Functions (p. ej. diaria 07:00).
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const today = new Date().toISOString().slice(0, 10);
  const in15 = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);

  // 1) Marcar como vencidos los certificados cuya fecha ya pasó.
  const { data: expired } = await supabase
    .from("balance_certificates")
    .update({ status: "vencido" })
    .lt("expiry_date", today)
    .in("status", ["vigente", "cargado", "pendiente"])
    .select("id");

  // 2) Certificados próximos a vencer (<= 15 días).
  const { data: upcoming } = await supabase
    .from("balance_certificates")
    .select("id,case_id,expiry_date,credit_cases(code)")
    .gte("expiry_date", today)
    .lte("expiry_date", in15)
    .in("status", ["vigente", "cargado"]);

  const { data: coords } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "coordinator")
    .eq("active", true);

  const notifs: Record<string, unknown>[] = [];
  for (const cert of upcoming ?? []) {
    for (const u of coords ?? []) {
      notifs.push({
        recipient_id: u.id,
        type: "alerta",
        title: "Certificado próximo a vencer",
        body: `Caso ${(cert.credit_cases as { code?: string } | null)?.code ?? ""}: certificado vence el ${cert.expiry_date}.`,
        related_entity_type: "case",
        related_entity_id: cert.case_id,
      });
    }
  }
  if (notifs.length) await supabase.from("notifications").insert(notifs);

  return new Response(
    JSON.stringify({ expired: expired?.length ?? 0, upcoming: upcoming?.length ?? 0 }),
    { headers: { "Content-Type": "application/json" } },
  );
});
