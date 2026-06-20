"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className="flex items-center gap-2 rounded-brand-sm px-3 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-light hover:text-brand-dark"
    >
      <LogOut className="h-4 w-4" />
      Cerrar sesión
    </button>
  );
}
