"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "light" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  light: "btn-light",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

export function SubmitButton({
  children,
  variant = "primary",
  size,
  className,
}: {
  children: React.ReactNode;
  variant?: Variant;
  size?: "sm";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn("btn", VARIANTS[variant], size === "sm" && "btn-sm", className)}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
