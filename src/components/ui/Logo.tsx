import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export function Logo({
  className,
  width = 150,
  invert,
}: {
  className?: string;
  width?: number;
  invert?: boolean;
}) {
  return (
    <Image
      src="/assets/logo.png"
      alt="CrediAyudarte"
      width={width}
      height={Math.round((width / 150) * 42)}
      priority
      className={cn("h-auto w-auto", invert && "brightness-0 invert", className)}
      style={{ width, height: "auto" }}
    />
  );
}
