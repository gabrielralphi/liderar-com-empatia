"use client";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

/** Barra de progresso discreta. `rotulo` é lido por leitores de tela. */
export function Progresso({ valor, rotulo, className }: { valor: number; rotulo: string; className?: string }) {
  return (
    <ProgressPrimitive.Root
      value={valor}
      aria-label={rotulo}
      className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-superficie-2", className)}
    >
      <ProgressPrimitive.Indicator
        className="h-full bg-primaria transition-transform duration-300 ease-suave"
        style={{ transform: `translateX(-${100 - valor}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
