"use client";
import Link from "next/link";
import { ArrowLeft, CircleCheck, CircleDashed, Clock, PlayCircle } from "lucide-react";
import { TravaFinal } from "@/components/app/trava-final";
import { useLider } from "@/components/app/lider-provider";
import { EmBreve } from "@/components/app/em-breve";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Progresso } from "@/components/ui/progress";
import { conteudos, modulos, nomeCompetencia } from "@/lib/content";
import { progressoModulo, proximaLicao, statusLicao } from "@/lib/progresso";
import { cn } from "@/lib/utils";

const rotuloEtapa = { licao: "Lição", simulado: "Simulado", quiz: "Quiz", reflexao: "Reflexão", missao: "Missão da semana" };

export function ModuloView({ moduloId }: { moduloId: string }) {
  const lider = useLider();
  const m = modulos.find((x) => x.id === moduloId)!;
  const c = conteudos[moduloId];
  const fracao = c ? progressoModulo(c, lider.progresso, lider.missoes) : 0;
  const proxima = c ? proximaLicao(c, lider.progresso, lider.missoes) : null;

  return (
    <div className="space-y-6">
      <Link href="/trilha" className="inline-flex min-h-11 items-center gap-2 text-texto-suave hover:text-texto">
        <ArrowLeft aria-hidden className="size-4" /> Trilha
      </Link>
      <div>
        <p className="text-sm font-medium text-primaria">Módulo {m.numero}</p>
        <h1 className="mt-1 text-3xl">{m.titulo}</h1>
        <p className="mt-2 text-lg text-texto-suave">{m.promessa}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-texto-suave">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden className="size-4" /> cerca de {m.duracaoMin} min
          </span>
          <span>Trabalha: {m.competencias.map((x) => nomeCompetencia[x]).join(", ")}</span>
        </p>
      </div>

      {!c ? (
        <EmBreve fase={m.numero === 5 ? 2 : 3} titulo="Este módulo ainda está sendo escrito" texto="Enquanto isso, comece pelo Módulo 1: ele é a base de todos os outros." />
      ) : (
        <TravaFinal moduloId={moduloId} estrutura={conteudos}>
          <Card>
            <div className="flex items-center gap-3">
              <Progresso valor={fracao * 100} rotulo={`Módulo ${Math.round(fracao * 100)}% concluído`} />
              <p className="shrink-0 text-sm text-texto-suave">{Math.round(fracao * 100)}%</p>
            </div>
            {proxima && (
              <Button asChild className="mt-4">
                <Link href={`/trilha/${moduloId}/${proxima.id}`}>
                  <PlayCircle aria-hidden />
                  {fracao === 0 ? "Começar" : "Continuar"}: {proxima.titulo}
                </Link>
              </Button>
            )}
            {!proxima && <p className="mt-3 font-semibold text-apoio">Módulo concluído.</p>}
          </Card>

          <ol className="space-y-2">
            {c.licoes.map((l) => {
              const s = statusLicao(l.id, lider.progresso, lider.missoes, l.etapa);
              const Icone = s === "concluida" ? CircleCheck : s === "em-andamento" ? PlayCircle : CircleDashed;
              return (
                <li key={l.id}>
                  <Link
                    href={`/trilha/${moduloId}/${l.id}`}
                    className="flex min-h-16 items-center gap-4 rounded-md border border-borda bg-superficie p-4 transition-colors hover:border-borda-forte"
                  >
                    <Icone aria-hidden className={cn("size-6 shrink-0", s === "concluida" ? "text-apoio" : s === "em-andamento" ? "text-primaria" : "text-texto-suave")} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-texto-suave">
                        {l.etapa === "licao" ? `Lição ${l.numero}` : rotuloEtapa[l.etapa]} · {l.duracaoMin} min
                      </span>
                      <span className="block font-semibold">{l.titulo}</span>
                      {l.ideia && <span className="block text-sm text-texto-suave">{l.ideia}</span>}
                    </span>
                    <span className="sr-only">
                      {s === "concluida" ? "Concluída" : s === "em-andamento" ? "Em andamento" : "Não iniciada"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>

          {moduloId === "m12" && (
            <Card className="border-2 border-primaria">
              <p className="font-serif text-xl font-semibold">Encerramento do curso</p>
              <p className="mt-1 text-texto-suave">
                Simulado final, diagnóstico final, a carta do primeiro dia, o seu plano 30-60-90 e o certificado.
              </p>
              <Button asChild className="mt-4">
                <Link href="/encerramento">Ir para o encerramento</Link>
              </Button>
            </Card>
          )}

          <details className="rounded-md border border-borda bg-superficie p-4">
            <summary className="min-h-8 cursor-pointer font-semibold">Para ir além: referências do módulo</summary>
            <ul className="mt-3 space-y-2 text-texto-suave">
              {c.referencias.map((r) => (
                <li key={r}>
                  <Md>{r}</Md>
                </li>
              ))}
            </ul>
          </details>
        </TravaFinal>
      )}
    </div>
  );
}
