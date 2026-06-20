import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["admin"]);
  return (
    <div>
      <PageHeader eyebrow="Configuración" title="Administración" description="Usuarios, entidades financieras y pagadurías." />
      <Tabs
        items={[
          { href: "/admin/usuarios", label: "Usuarios" },
          { href: "/admin/entidades", label: "Entidades financieras" },
          { href: "/admin/pagadoras", label: "Pagadurías" },
        ]}
      />
      {children}
    </div>
  );
}
