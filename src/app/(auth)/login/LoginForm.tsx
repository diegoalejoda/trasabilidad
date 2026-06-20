"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Field, Input } from "@/components/ui/Field";
import { FormFeedback } from "@/components/ui/FormFeedback";
import { Loader2 } from "lucide-react";

const DEMO = [
  { label: "Administrador", email: "admin@crediayudarte.test" },
  { label: "Coordinadora (Carla)", email: "carla@crediayudarte.test" },
  { label: "Asesor", email: "asesor@crediayudarte.test" },
  { label: "Analista", email: "analista@crediayudarte.test" },
  { label: "Consulta", email: "consulta@crediayudarte.test" },
];

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Correo o contraseña incorrectos.");
      setLoading(false);
      return;
    }
    const redirect = params.get("redirect") || "/dashboard";
    router.push(redirect);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      {error ? <FormFeedback state={{ error }} /> : null}
      <Field label="Correo" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tucorreo@crediayudarte.com"
        />
      </Field>
      <Field label="Contraseña" htmlFor="password">
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </Field>
      <button type="submit" disabled={loading} className="btn btn-primary btn-block mt-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Ingresar
      </button>

      <details className="mt-2 rounded-brand-sm border border-brand-light bg-brand-light/40 p-3 text-xs text-brand-text">
        <summary className="cursor-pointer font-bold text-brand-dark">
          Usuarios de prueba (contraseña: Crediayudarte2026*)
        </summary>
        <ul className="mt-2 space-y-1">
          {DEMO.map((u) => (
            <li key={u.email}>
              <button
                type="button"
                className="text-left text-brand-greenDark hover:underline"
                onClick={() => {
                  setEmail(u.email);
                  setPassword("Crediayudarte2026*");
                }}
              >
                {u.label}: {u.email}
              </button>
            </li>
          ))}
        </ul>
      </details>
    </form>
  );
}
