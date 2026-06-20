import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, profile } = await requireProfile();
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .eq("read", false);

  return (
    <AppShell
      profile={{
        full_name: profile.full_name,
        role: profile.role,
        email: profile.email ?? undefined,
      }}
      notifCount={count ?? 0}
    >
      {children}
    </AppShell>
  );
}
