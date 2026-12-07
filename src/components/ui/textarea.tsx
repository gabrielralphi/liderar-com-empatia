import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-sm border border-borda-forte bg-superficie px-4 py-3 text-base leading-relaxed text-texto placeholder:text-texto-suave",
        className,
      )}
      {...props}
    />
  );
}
