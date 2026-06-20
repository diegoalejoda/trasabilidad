import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Profile, UserRole } from "@/types/domain";

/** Devuelve el perfil del usuario autenticado, o null. */
export async function getProfile(): Promise<{
  userId: string;
  email: string | undefined;
  profile: Profile;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;
  return { userId: user.id, email: user.email, profile };
}

/** Exige sesión; redirige a /login si no hay. */
export async function requireProfile() {
  const res = await getProfile();
  if (!res) redirect("/login");
  return res;
}

/** Exige uno de los roles indicados; redirige a /dashboard si no cumple. */
export async function requireRole(roles: UserRole[]) {
  const res = await requireProfile();
  if (!roles.includes(res.profile.role)) redirect("/dashboard");
  return res;
}

export function isStaff(role: UserRole) {
  return role === "admin" || role === "coordinator" || role === "analyst";
}

export function isAnalyst(role: UserRole) {
  return role === "admin" || role === "analyst";
}

export function canCreate(role: UserRole) {
  return role !== "viewer";
}

export function canEditEntities(role: UserRole) {
  return isStaff(role);
}
