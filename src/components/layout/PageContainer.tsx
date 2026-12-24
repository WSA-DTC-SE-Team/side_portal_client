import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function PageContainer({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={cn(
        "min-w-0 flex-1 space-y-section p-page outline-none",
        className,
      )}
      {...props}
    />
  );
}
