import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/ui/Logo";
import { ShieldCheck, Clock, HeartHandshake } from "lucide-react";

export const metadata = { title: "Ingresar | CrediAyudarte CRM" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel de marca */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-green to-brand-greenDark p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(241,207,0,0.35) 0%, rgba(241,207,0,0) 70%)",
          }}
        />
        <div className="rounded-brand bg-white/95 p-4 shadow-soft">
          <Logo width={170} />
        </div>
        <div className="relative z-10 max-w-md">
          <h2 className="font-slab text-3xl font-bold leading-tight text-white">
            CRM de originación de crédito de libranza
          </h2>
          <p className="mt-3 text-white/85">
            Gestiona clientes, preanálisis, ofertas, compra de cartera y
            desembolsos con trazabilidad total del proceso.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-brand-yellow" /> Permisos por
              rol y auditoría de cambios
            </li>
            <li className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-brand-yellow" /> Tareas y alertas
              automáticas del proceso
            </li>
            <li className="flex items-center gap-3">
              <HeartHandshake className="h-5 w-5 text-brand-yellow" /> Para
              pensionados y empleados públicos
            </li>
          </ul>
        </div>
        <p className="relative z-10 text-xs text-white/70">
          © {new Date().getFullYear()} CrediAyudarte · Te ayudamos de verdad
        </p>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo width={150} />
          </div>
          <span className="eyebrow mb-2">Acceso interno</span>
          <h1 className="text-2xl font-black text-brand-dark">Inicia sesión</h1>
          <p className="mt-1 text-sm text-brand-text">
            Ingresa con tu cuenta para continuar.
          </p>
          <Suspense fallback={<div className="mt-8 text-sm text-brand-text">Cargando…</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
