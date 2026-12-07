"use client";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { competencias } from "@/lib/content";
import type { ResultadoDiagnostico } from "@/lib/storage";

const nomes = { inicio: "Início", meio: "Meio", fim: "Fim" };

/**
 * Radar sobreposto e a variação por competência entre a primeira e a última medição.
 * As do meio, se houver, aparecem só no radar.
 */
export function ComparacaoRadar({ medicoes }: { medicoes: ResultadoDiagnostico[] }) {
  const antes = medicoes[0];
  const depois = medicoes[medicoes.length - 1];
  const linhas = competencias.map((c) => ({ c, a: antes.notas[c.id], d: depois.notas[c.id], delta: depois.notas[c.id] - antes.notas[c.id] }));
  const maior = [...linhas].sort((x, y) => y.delta - x.delta)[0];
  const quedas = linhas.filter((l) => l.delta < 0);
  return (
    <div className="space-y-6">
      <Card>
        <RadarLideranca
          series={medicoes.map((m) => ({ nome: nomes[m.momento], notas: m.notas }))}
        />
      </Card>
      <Card>
        <h2 className="text-xl">
          O que mudou <span className="text-base font-normal text-texto-suave">({nomes[antes.momento].toLowerCase()} → {nomes[depois.momento].toLowerCase()})</span>
        </h2>
        <ul className="mt-3 divide-y divide-borda">
          {linhas.map(({ c, a, d, delta }) => {
            const Icone = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Minus;
            return (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <span>{c.nome}</span>
                <span className="flex items-center gap-2 tabular-nums">
                  <span className="text-texto-suave">
                    {a} → {d}
                  </span>
                  <span className={delta > 0 ? "text-apoio" : delta < 0 ? "text-atencao" : "text-texto-suave"}>
                    <Icone aria-hidden className="inline size-4" />
                    <span className="sr-only">{delta > 0 ? "subiu" : delta < 0 ? "caiu" : "igual"}</span> {delta > 0 ? `+${delta}` : delta}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {maior.delta > 0 && (
          <p className="mt-4">
            Seu maior avanço foi em <strong className="font-semibold">{maior.c.nome.toLowerCase()}</strong>.
          </p>
        )}
        {quedas.length > 0 && (
          <p className="mt-2 text-texto-suave">
            Uma nota que cai depois de estudar o assunto costuma ser sinal de que você passou a enxergar melhor, e não de que piorou. Vale olhar
            com calma para {quedas.map((q) => q.c.nome.toLowerCase()).join(" e ")}.
          </p>
        )}
      </Card>
    </div>
  );
}
