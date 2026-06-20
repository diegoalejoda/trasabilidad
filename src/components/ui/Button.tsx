import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "light" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  light: "btn-light",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

function classes(variant: Variant, size?: "sm", className?: string) {
  return cn("btn", VARIANTS[variant], size === "sm" && "btn-sm", className);
}

export function Button({
  variant = "primary",
  size,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: "sm" }) {
  return <button className={classes(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "sm" }) {
  return <Link className={classes(variant, size, className)} {...props} />;
}
