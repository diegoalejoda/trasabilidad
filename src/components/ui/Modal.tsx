"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "light" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  light: "btn-light",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

/**
 * Modal con disparador propio. `children` es una función que recibe `close`
 * para poder cerrar el modal tras enviar un formulario.
 */
export function Modal({
  triggerLabel,
  triggerVariant = "primary",
  triggerSize,
  triggerClassName,
  title,
  wide,
  children,
}: {
  triggerLabel: ReactNode;
  triggerVariant?: Variant;
  triggerSize?: "sm";
  triggerClassName?: string;
  title: string;
  wide?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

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
            onClick={close}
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
                onClick={close}
                className="rounded-full p-1 text-brand-text hover:bg-brand-light hover:text-brand-dark"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">{children(close)}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
