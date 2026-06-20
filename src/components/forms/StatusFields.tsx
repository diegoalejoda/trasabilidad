import { Field, Select, Textarea } from "@/components/ui/Field";
import { CASE_STATUS_ORDER, CASE_STATUS_META } from "@/lib/constants";
import type { CaseStatus } from "@/types/domain";

export function StatusFields({
  caseId,
  current,
}: {
  caseId: string;
  current: CaseStatus;
}) {
  return (
    <>
      <input type="hidden" name="case_id" value={caseId} />
      <Field label="Nuevo estado" htmlFor="status">
        <Select id="status" name="status" defaultValue={current}>
          {CASE_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {CASE_STATUS_META[s].label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Motivo de rechazo"
        htmlFor="rejection_reason"
        hint="Solo se usa si el estado es «No viable»."
      >
        <Textarea id="rejection_reason" name="rejection_reason" />
      </Field>
    </>
  );
}
