import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-md border border-borda bg-superficie p-5 sm:p-6", className)} {...props} />;
}

export function Rotulo({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm font-medium uppercase tracking-wide text-texto-suave", className)} {...props} />;
}
