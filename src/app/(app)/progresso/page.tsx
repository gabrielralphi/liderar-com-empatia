"use client";
import { useLider } from "@/components/app/lider-provider";
import Link from "next/link";
import { Award, Flame, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Rotulo } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { cenarios, competencias, conteudos, tecnicaPorId } from "@/lib/content";
import { calcularConquistas } from "@/lib/conquistas";
import { MODULOS_PARA_RADAR_DO_MEIO, modulosConcluidos } from "@/lib/progresso";
import { melhorSequencia, sequenciaAtual } from "@/lib/sequencia";
import { cn } from "@/lib/utils";
import { formatarData } from "@/lib/utils";

const nomesMomento = { inicio: "Início", meio: "Meio", fim: "Fim" };

export default function Progresso() {
  const lider = useLider();
  const series = lider.diagnosticos.map((d) => ({ nome: nomesMomento[d.momento], notas: d.notas }));
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const meio = lider.diagnosticos.find((d) => d.momento === "meio");
  const feitos = modulosConcluidos(conteudos, lider.progresso, lider.missoes);
  const conquistas = calcularConquistas(lider, conteudos, cenarios);
  const ganhas = conquistas.filter((c) => c.conquistada).length;
  // Técnicas praticadas: as dos simulados que você jogou e as dos módulos com missão feita.
  const praticadas = new Set<string>();
  for (const t of lider.tentativas) if (cenarios[t.cenarioId]?.moduleId) cenarios[t.cenarioId].techniques.forEach((x) => praticadas.add(x));
  for (const m of lider.missoes)
    if (m.status === "feita") for (const c of Object.values(cenarios)) if (c.moduleId === m.moduloId) c.techniques.forEach((x) => praticadas.add(x));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Progresso</h1>
        {inicio && <p className="mt-2 text-texto-suave">Diagnóstico inicial feito em {formatarData(inicio.feitoEm)}.</p>}
      </div>
      <Card>
        <RadarLideranca series={series} />
        <p className="mt-2 text-sm text-texto-suave">
          Você refaz o diagnóstico ao concluir {MODULOS_PARA_RADAR_DO_MEIO} módulos e no encerramento, e as três medições aparecem juntas
          aqui.
        </p>
        {meio ? (
          <Link href="/diagnostico/meio" className="mt-3 inline-block text-sm font-medium text-primaria underline underline-offset-4">
            Ver a comparação entre o início e o meio
          </Link>
        ) : feitos.length >= MODULOS_PARA_RADAR_DO_MEIO ? (
          <Button asChild className="mt-4">
            <Link href="/diagnostico/meio">Fazer o radar do meio</Link>
          </Button>
        ) : (
          <p className="mt-3 text-sm font-medium">
            Módulos concluídos: {feitos.length} de {MODULOS_PARA_RADAR_DO_MEIO} para o radar do meio.
          </p>
        )}
      </Card>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card>
          <Rotulo>Módulos</Rotulo>
          <p className="mt-2 font-serif text-2xl font-semibold">{feitos.length} de 12</p>
        </Card>
        <Card>
          <Rotulo>Sequência</Rotulo>
          <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">
            <Flame aria-hidden className="size-5 text-primaria" />
            {sequenciaAtual(lider.diasAtivos)}
          </p>
          <p className="text-sm text-texto-suave">Melhor: {melhorSequencia(lider.diasAtivos)} {melhorSequencia(lider.diasAtivos) === 1 ? "dia" : "dias"}</p>
        </Card>
        <Card>
          <Rotulo>Conquistas</Rotulo>
          <p className="mt-2 font-serif text-2xl font-semibold">{ganhas}</p>
        </Card>
      </div>

      <section aria-labelledby="titulo-conquistas">
        <h2 id="titulo-conquistas" className="text-2xl">
          Conquistas
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {conquistas.map((c) => (
            <li
              key={c.id}
              className={cn("flex gap-3 rounded-md border p-4", c.conquistada ? "border-apoio/40 bg-apoio-suave/50" : "border-dashed border-borda bg-superficie")}
            >
              {c.conquistada ? (
                <Award aria-hidden className="mt-0.5 size-6 shrink-0 text-apoio" />
              ) : (
                <Lock aria-hidden className="mt-0.5 size-5 shrink-0 text-texto-suave" />
              )}
              <div>
                <p className={cn("font-semibold", !c.conquistada && "text-texto-suave")}>
                  {c.titulo}
                  <span className="sr-only">{c.conquistada ? " (conquistada)" : " (ainda não)"}</span>
                </p>
                <p className="text-sm text-texto-suave">{c.descricao}</p>
                {c.em && <p className="mt-1 text-xs text-texto-suave">{formatarData(c.em)}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Card>
        <h2 className="text-xl">Técnicas praticadas</h2>
        {praticadas.size ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {[...praticadas].map((id) => (
              <li key={id}>
                <Link href={`/biblioteca/${id}`} className="inline-flex min-h-10 items-center rounded-full border border-borda-forte bg-superficie px-3 text-sm hover:border-primaria">
                  {tecnicaPorId[id]?.nome ?? id}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-texto-suave">Elas aparecem aqui quando você joga um simulado ou conclui uma missão.</p>
        )}
      </Card>
      <Card>
        <h2 className="text-xl">O que cada eixo mede</h2>
        <dl className="mt-3 space-y-3">
          {competencias.map((c) => (
            <div key={c.id}>
              <dt className="font-semibold">
                {c.nome} <span className="font-normal text-texto-suave">· {inicio?.notas[c.id] ?? "–"}</span>
              </dt>
              <dd className="text-texto-suave">{c.descricao}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
