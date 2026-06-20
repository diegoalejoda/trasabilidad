// Edge Function: stub de notificación externa (correo / WhatsApp).
// Estructura lista para integrar en fase 2 con el pipeline n8n
// (https://flujos.crediayudarte.co). Por ahora solo registra el payload.
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  let payload: Record<string, unknown> = {};
  try {
    payload = await req.json();
  } catch {
    payload = {};
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Si llega recipient_id + title se crea una notificación in-app.
  if (payload.recipient_id && payload.title) {
    await supabase.from("notifications").insert({
      recipient_id: payload.recipient_id,
      type: (payload.type as string) ?? "info",
      title: payload.title,
      body: (payload.body as string) ?? null,
    });
  }

  // TODO (fase 2): reenviar a n8n para envío real por WhatsApp / correo.
  console.log("notify payload:", JSON.stringify(payload));

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
