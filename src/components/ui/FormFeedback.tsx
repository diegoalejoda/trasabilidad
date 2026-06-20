import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type ActionState = { error?: string; success?: string } | null;

export function FormFeedback({ state }: { state: ActionState }) {
  if (!state?.error && !state?.success) return null;
  const isError = !!state.error;
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-brand-sm px-4 py-3 text-sm font-medium",
        isError
          ? "bg-[#FDEBEC] text-[#9F2F2D]"
          : "bg-brand-green/12 text-brand-greenDark",
      )}
    >
      {isError ? (
        <AlertCircle className="h-5 w-5 shrink-0" />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0" />
      )}
      {state.error ?? state.success}
    </div>
  );
}
