import { Field, Input, Select } from "@/components/ui/Field";
import { ROLE_LABELS } from "@/lib/constants";
import type { Employer, FinancialEntity, Profile, UserRole } from "@/types/domain";

export function EmployerFields({ employer }: { employer?: Employer }) {
  return (
    <>
      {employer ? <input type="hidden" name="id" value={employer.id} /> : null}
      <Field label="Nombre" htmlFor="name">
        <Input id="name" name="name" required defaultValue={employer?.name ?? ""} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="NIT" htmlFor="nit">
          <Input id="nit" name="nit" defaultValue={employer?.nit ?? ""} />
        </Field>
        <Field label="Tipo" htmlFor="type">
          <Select id="type" name="type" defaultValue={employer?.type ?? ""}>
            <option value="">—</option>
            <option value="pagaduria">Pagaduría</option>
            <option value="fondo_pension">Fondo de pensión</option>
            <option value="entidad_publica">Entidad pública</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Contacto" htmlFor="contact_name">
          <Input id="contact_name" name="contact_name" defaultValue={employer?.contact_name ?? ""} />
        </Field>
        <Field label="Teléfono" htmlFor="contact_phone">
          <Input id="contact_phone" name="contact_phone" defaultValue={employer?.contact_phone ?? ""} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Correo" htmlFor="contact_email">
          <Input id="contact_email" name="contact_email" defaultValue={employer?.contact_email ?? ""} />
        </Field>
        <Field label="Día de pago" htmlFor="payment_day">
          <Input id="payment_day" name="payment_day" type="number" min="1" max="31" defaultValue={employer?.payment_day ?? ""} />
        </Field>
      </div>
    </>
  );
}

export function EntityFields({ entity }: { entity?: FinancialEntity }) {
  return (
    <>
      {entity ? <input type="hidden" name="id" value={entity.id} /> : null}
      <Field label="Nombre" htmlFor="name">
        <Input id="name" name="name" required defaultValue={entity?.name ?? ""} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="NIT" htmlFor="nit">
          <Input id="nit" name="nit" defaultValue={entity?.nit ?? ""} />
        </Field>
        <Field label="Plataforma" htmlFor="platform_name">
          <Input id="platform_name" name="platform_name" defaultValue={entity?.platform_name ?? ""} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Contacto" htmlFor="contact_name">
          <Input id="contact_name" name="contact_name" defaultValue={entity?.contact_name ?? ""} />
        </Field>
        <Field label="Teléfono" htmlFor="contact_phone">
          <Input id="contact_phone" name="contact_phone" defaultValue={entity?.contact_phone ?? ""} />
        </Field>
      </div>
      <Field label="Correo" htmlFor="contact_email">
        <Input id="contact_email" name="contact_email" defaultValue={entity?.contact_email ?? ""} />
      </Field>
    </>
  );
}

export function ProfileFields({ profile }: { profile: Profile }) {
  return (
    <>
      <input type="hidden" name="id" value={profile.id} />
      <Field label="Nombre" htmlFor="full_name">
        <Input id="full_name" name="full_name" required defaultValue={profile.full_name} />
      </Field>
      <Field label="Correo" htmlFor="email">
        <Input id="email" name="email" defaultValue={profile.email ?? ""} disabled />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Teléfono" htmlFor="phone">
          <Input id="phone" name="phone" defaultValue={profile.phone ?? ""} />
        </Field>
        <Field label="Rol" htmlFor="role">
          <Select id="role" name="role" defaultValue={profile.role}>
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </Select>
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm font-bold text-brand-dark">
        <input type="checkbox" name="active" defaultChecked={profile.active} className="h-4 w-4 accent-brand-green" /> Usuario activo
      </label>
    </>
  );
}
