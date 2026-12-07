"use client";
import { cn } from "@/lib/utils";
import type { Opcao } from "@/lib/content/schema";

/** Grupo de opções de escolha única, acessível como radio group nativo. */
export function EscolhaUnica({
  nome,
  legenda,
  opcoes,
  valor,
  onChange,
  colunas = 2,
}: {
  nome: string;
  legenda: string;
  opcoes: Opcao[];
  valor?: string;
  onChange: (v: string) => void;
  colunas?: 1 | 2 | 3;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-medium">{legenda}</legend>
      <div className={cn("grid gap-2", colunas === 2 && "sm:grid-cols-2", colunas === 3 && "sm:grid-cols-3")}>
        {opcoes.map((o) => (
          <label
            key={o.id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border-2 px-4 py-2.5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--foco)",
              valor === o.id ? "border-primaria bg-primaria-suave" : "border-borda bg-superficie hover:border-borda-forte",
            )}
          >
            <input
              type="radio"
              name={nome}
              value={o.id}
              checked={valor === o.id}
              onChange={() => onChange(o.id)}
              className="size-4 accent-primaria"
            />
            <span>{o.rotulo}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
