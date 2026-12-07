"use client";
import { Check, CircleDot, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type EstadoAlternativa = "padrao" | "selecionada" | "boa" | "mista" | "ruim" | "esmaecida";

const estilos: Record<EstadoAlternativa, string> = {
  padrao: "border-borda-forte bg-superficie enabled:hover:border-primaria enabled:hover:bg-primaria-suave/40",
  selecionada: "border-primaria bg-primaria-suave",
  boa: "border-apoio bg-apoio-suave",
  mista: "border-atencao bg-atencao-suave",
  ruim: "border-atencao bg-atencao-suave",
  esmaecida: "border-borda bg-superficie text-texto-suave opacity-70",
};

const selo: Partial<Record<EstadoAlternativa, { icone: React.ReactNode; texto: string; cor: string }>> = {
  boa: { icone: <Check aria-hidden />, texto: "Boa escolha", cor: "text-apoio" },
  mista: { icone: <CircleDot aria-hidden />, texto: "Tem um custo", cor: "text-atencao" },
  ruim: { icone: <TriangleAlert aria-hidden />, texto: "Tentador, mas…", cor: "text-atencao" },
};

/**
 * Botão de escolha em largura total. O estado nunca é comunicado só por cor:
 * boa, mista e ruim também levam ícone e texto.
 */
export function Alternativa({
  texto,
  estado = "padrao",
  onClick,
  disabled,
  letra,
}: {
  texto: string;
  estado?: EstadoAlternativa;
  onClick?: () => void;
  disabled?: boolean;
  letra?: string;
}) {
  const s = selo[estado];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={estado === "selecionada" ? true : undefined}
      className={cn(
        "flex w-full items-start gap-3 rounded-md border-2 p-4 text-left text-base leading-snug transition-colors duration-150 disabled:cursor-default",
        estilos[estado],
      )}
    >
      {letra && (
        <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-borda-forte text-sm font-semibold">
          {letra}
        </span>
      )}
      <span className="flex-1">
        {texto}
        {s && (
          <span className={cn("mt-2 flex items-center gap-1.5 text-sm font-semibold [&_svg]:size-4", s.cor)}>
            {s.icone}
            {s.texto}
          </span>
        )}
      </span>
    </button>
  );
}
