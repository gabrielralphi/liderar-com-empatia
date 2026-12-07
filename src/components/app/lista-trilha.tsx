import { Lock } from "lucide-react";
import { modulos } from "@/lib/content";
import type { EntradaTrilha } from "@/lib/trilha";
import { cn } from "@/lib/utils";

/** Lista numerada dos módulos na ordem da trilha, com o motivo dos primeiros. */
export function ListaTrilha({ trilha, className }: { trilha: EntradaTrilha[]; className?: string }) {
  return (
    <ol className={cn("space-y-3", className)}>
      {trilha.map((t, i) => {
        const m = modulos.find((x) => x.id === t.moduloId)!;
        const ultimo = i === trilha.length - 1;
        return (
          <li key={m.id} className="flex gap-4 rounded-md border border-borda bg-superficie p-4">
            <span
              aria-hidden
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                i < 4 ? "bg-primaria text-primaria-contraste" : "bg-superficie-2 text-texto-suave",
              )}
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                <span className="text-texto-suave">Módulo {m.numero} · </span>
                {m.titulo}
              </p>
              <p className="text-texto-suave">{m.promessa}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-texto-suave">
                {ultimo && <Lock aria-hidden className="size-3.5" />}
                {m.duracaoMin} min{ultimo && " · liberado depois dos outros módulos"}
              </p>
              {t.motivo && <p className="mt-1 text-sm font-medium text-primaria">{t.motivo}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
