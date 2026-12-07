"use client";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { diagnostico } from "@/lib/content";
import type { Respostas } from "@/lib/diagnostico";
import { cn } from "@/lib/utils";

/** As perguntas do diagnóstico, uma por vez. Usado no início, no meio e no fim do curso. */
export function QuestionarioDiagnostico({ onConcluir, instrucao = diagnostico.instrucao }: { onConcluir: (r: Respostas) => void | Promise<void>; instrucao?: string }) {
  const [respostas, setRespostas] = useState<Respostas>({});
  const [indice, setIndice] = useState(0);
  const perguntas = diagnostico.perguntas;
  const p = perguntas[indice];

  const responder = async (valor: number) => {
    const novas = { ...respostas, [p.id]: valor };
    setRespostas(novas);
    if (indice < perguntas.length - 1) {
      setIndice(indice + 1);
      return;
    }
    await onConcluir(novas);
  };

  return (
    <>
      {indice === 0 && <p className="mb-6 rounded-md bg-superficie-2 p-4 text-texto-suave">{instrucao}</p>}
      <p className="text-sm text-texto-suave" aria-live="polite">
        Pergunta {indice + 1} de {perguntas.length}
      </p>
      <fieldset key={p.id} className="animar-entrada mt-2">
        <legend className="font-serif text-2xl font-semibold leading-snug">{p.afirmacao}</legend>
        <div className="mt-6 grid gap-2">
          {diagnostico.escala.map((rotulo, i) => {
            const valor = i + 1;
            const marcado = respostas[p.id] === valor;
            return (
              <button
                key={rotulo}
                type="button"
                aria-pressed={marcado}
                onClick={() => responder(valor)}
                className={cn(
                  "flex min-h-12 items-center gap-3 rounded-md border-2 px-4 text-left transition-colors duration-150",
                  marcado ? "border-primaria bg-primaria-suave" : "border-borda bg-superficie hover:border-primaria",
                )}
              >
                <span aria-hidden className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={cn("size-2 rounded-full", n <= valor ? "bg-primaria" : "bg-borda")} />
                  ))}
                </span>
                {rotulo}
              </button>
            );
          })}
        </div>
      </fieldset>
      {indice > 0 && (
        <Button variant="fantasma" className="mt-6 -ml-3" onClick={() => setIndice(indice - 1)}>
          <ArrowLeft aria-hidden /> Voltar
        </Button>
      )}
    </>
  );
}
