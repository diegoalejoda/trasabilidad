"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { FormFeedback, type ActionState } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";

type Variant = "primary" | "secondary" | "light" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  light: "btn-light",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * Modal con formulario conectado a un Server Action vía useActionState.
 * Cierra automáticamente cuando la acción devuelve `success`.
 */
export function ModalForm({
  triggerLabel,
  triggerVariant = "primary",
  triggerSize,
  triggerClassName,
  title,
  wide,
  action,
  submitLabel = "Guardar",
  children,
}: {
  triggerLabel: ReactNode;
  triggerVariant?: Variant;
  triggerSize?: "sm";
  triggerClassName?: string;
  title: string;
  wide?: boolean;
  action: Action;
  submitLabel?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.success) {
      const t = setTimeout(() => setOpen(false), 350);
      return () => clearTimeout(t);
    }
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "btn",
          VARIANTS[triggerVariant],
          triggerSize === "sm" && "btn-sm",
          triggerClassName,
        )}
      >
        {triggerLabel}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
          <div
            className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div
            className={cn(
              "relative z-10 my-auto w-full rounded-brand bg-white shadow-card",
              wide ? "max-w-3xl" : "max-w-lg",
            )}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-brand-light px-6 py-4">
              <h3 className="text-base font-bold text-brand-dark">{title}</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-brand-text hover:bg-brand-light hover:text-brand-dark"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form action={formAction} encType="multipart/form-data" className="p-6">
              <div className="flex flex-col gap-4">{children}</div>
              <div className="mt-5 flex flex-col gap-3">
                <FormFeedback state={state} />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setOpen(false)}
                  >
                    Cancelar
                  </button>
                  <SubmitButton>{submitLabel}</SubmitButton>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
