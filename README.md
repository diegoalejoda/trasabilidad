# CrediAyudarte CRM

CRM y sistema de originación de **crédito de libranza** para CrediAyudarte (Cúcuta, Colombia).
Gestiona todo el proceso —desde el primer contacto hasta el desembolso del remanente— con
trazabilidad total entre coordinación, asesores y analistas.

Construido con **Next.js 15 + TypeScript + Tailwind CSS** y **Supabase** (PostgreSQL, Auth,
Storage, Row Level Security y Edge Functions). La identidad visual reutiliza la marca de la
landing pública de CrediAyudarte (verde/amarillo, Roboto + Roboto Slab).

---

## Módulos

- **Dashboard** — KPIs, distribución por estado, alertas (certificados por vencer, tareas vencidas, próximos a desembolsar, seguimientos).
- **Clientes** — ficha con datos personales/laborales, capacidad de endeudamiento calculada, casos, documentos, comunicaciones, tareas y notas.
- **Casos de crédito** — ficha por pestañas: Resumen, Análisis y oferta (preanálisis, perfilamiento, ofertas), Compra de cartera (obligaciones, certificados, pagos, paz y salvos), Libranza y desembolso, Documentos, Tareas y comunicaciones, Auditoría.
- **Tablero Kanban** — arrastrar y soltar casos entre los 18 estados; cambios auditados.
- **Documentos** — carga a Storage privado, categorías, estados y descarga por enlaces firmados temporales.
- **Tareas** y **Comunicaciones** — control operativo y registro de llamadas/correos/WhatsApp/notas.
- **Reportes** — casos por estado/asesor/analista, desembolsos, motivos de rechazo, tiempo promedio a desembolso, pendientes.
- **Administración** — usuarios y roles, entidades financieras, pagadurías.
- **Auditoría** — línea de tiempo de cambios (solo administrador).

## Roles

| Rol | Acceso |
|---|---|
| Administrador | Todo: usuarios, permisos, entidades, reportes, auditoría. |
| Coordinadora (Carla) | Registra clientes, documentos, certificados, seguimiento. |
| Asesor comercial | Sus propios clientes y casos. |
| Analista de crédito | Preanálisis, perfilamiento, ofertas, decisiones. |
| Consulta | Solo lectura. |

Los permisos se aplican en **dos capas**: Row Level Security en la base de datos + guardas de ruta/UI.

---

## Requisitos

- Node.js 20+ y npm
- Una cuenta de [Supabase](https://supabase.com)
- (Opcional) [Supabase CLI](https://supabase.com/docs/guides/local-development) para migraciones locales

## Instalación

```bash
npm install
cp .env.example .env.local   # completa los valores
npm run dev                  # http://localhost:3000
```

### Variables de entorno (`.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxx
SIGNED_URL_TTL_SECONDS=120
```

> La app usa el cliente autenticado del servidor + RLS de Storage para los enlaces firmados,
> por lo que **no necesita la clave de servicio** en el frontend. La `service_role` solo la usan
> las Edge Functions (Supabase la inyecta automáticamente en su runtime).

---

## Configurar Supabase

1. **Crear el proyecto** en supabase.com y copiar `Project URL` y la `anon/publishable key` a `.env.local`.

2. **Aplicar el esquema y los datos semilla.** Con la Supabase CLI enlazada al proyecto:

   ```bash
   supabase link --project-ref TU_REF
   supabase db push          # aplica supabase/migrations/0001..0014
   psql "$DATABASE_URL" -f supabase/seed.sql   # datos ficticios (opcional)
   ```

   O bien, desde el **SQL Editor** del panel: ejecuta en orden los archivos de
   `supabase/migrations/` y luego `supabase/seed.sql`.

3. **Storage.** Las migraciones crean el bucket privado `documents` y sus políticas. No requiere
   pasos adicionales.

4. **Edge Functions.**

   ```bash
   supabase functions deploy certs-expiry followups-scanner notify
   ```

   Programar las dos primeras (recordatorios diarios) con `pg_cron` / Scheduled Functions, p. ej.:

   ```sql
   select cron.schedule('certs-expiry', '0 7 * * *',
     $$ select net.http_post(
        url := 'https://TU-PROYECTO.supabase.co/functions/v1/certs-expiry',
        headers := '{"Authorization":"Bearer SERVICE_ROLE_KEY"}'::jsonb) $$);
   ```

5. **Recomendado:** activar *Leaked Password Protection* en Authentication → Settings.

### Usuarios de prueba (seed)

Contraseña para todos: **`Crediayudarte2026*`**

| Rol | Correo |
|---|---|
| Administrador | `admin@crediayudarte.test` |
| Coordinadora | `carla@crediayudarte.test` |
| Asesor | `asesor@crediayudarte.test` |
| Analista | `analista@crediayudarte.test` |
| Consulta | `consulta@crediayudarte.test` |

Nuevos usuarios: se crean en **Supabase Auth** (registro o panel) y se les asigna rol en
**Administración → Usuarios**.

---

## Scripts

```bash
npm run dev         # desarrollo
npm run build       # build de producción
npm run start       # servir build
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run test        # pruebas (Vitest)
```

## Pruebas

`npm run test` cubre los cálculos financieros (capacidad de endeudamiento con tope legal del 50%
de la Ley 1527, cuota por amortización francesa, remanente) y los esquemas de validación (zod) y
de archivos. 18 pruebas.

---

## Despliegue en Vercel

1. Importar el repositorio en Vercel (framework Next.js, detección automática).
2. Configurar las variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SIGNED_URL_TTL_SECONDS`).
3. Deploy. El backend (Supabase) es independiente y ya está en la nube.

---

## Estructura

```
src/
  app/
    (auth)/login              # inicio de sesión
    (app)/                    # área protegida (sidebar + topbar)
      dashboard  clientes  casos  tablero
      documentos  tareas  comunicaciones  reportes
      admin  auditoria
  actions/                    # Server Actions por módulo
  components/                 # UI, formularios, layout, kanban, charts
  lib/                        # supabase (server/client/middleware), auth, validations, utils, constants
  types/                      # database.types.ts (generado) + domain.ts
supabase/
  migrations/                 # 0001..0014 (esquema, RLS, triggers, vistas)
  functions/                  # certs-expiry, followups-scanner, notify
  seed.sql                    # datos ficticios
```

## Seguridad

- Auth por cookies (`@supabase/ssr`) y middleware de protección de rutas.
- RLS en todas las tablas sensibles; helpers `SECURITY DEFINER` para los permisos.
- Documentos en bucket **privado**; acceso solo por enlaces firmados temporales.
- Auditoría automática de cambios (tabla `audit_logs`, solo lectura para admin).
- Validación de formularios (zod) y de archivos (tipo MIME + tamaño máx. 10 MB).

## Fase 2 (preparado, no incluido)

El modelo de datos deja campos listos (`lead_source`, `external_ref`, `raw`, `source/raw_payload`)
para integrar el pipeline existente de **n8n / WhatsApp** (`flujos.crediayudarte.co`) y las
**centrales de riesgo** sin cambios de esquema.

---

© CrediAyudarte — Te ayudamos de verdad.
