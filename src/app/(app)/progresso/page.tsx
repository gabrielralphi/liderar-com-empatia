"use client";
import { useLider } from "@/components/app/lider-provider";
import { EmBreve } from "@/components/app/em-breve";
import { Card } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { competencias } from "@/lib/content";
import { formatarData } from "@/lib/utils";

const nomesMomento = { inicio: "Início", meio: "Meio", fim: "Fim" };

export default function Progresso() {
  const lider = useLider();
  const series = lider.diagnosticos.map((d) => ({ nome: nomesMomento[d.momento], notas: d.notas }));
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Progresso</h1>
        {inicio && <p className="mt-2 text-texto-suave">Diagnóstico inicial feito em {formatarData(inicio.feitoEm)}.</p>}
      </div>
      <Card>
        <RadarLideranca series={series} />
        <p className="mt-2 text-sm text-texto-suave">
          Você refaz o diagnóstico ao concluir 6 módulos e no encerramento, e as três medições aparecem juntas aqui.
        </p>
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
      <EmBreve fase={3} titulo="Conquistas e técnicas dominadas" texto="Marcos com significado, como o primeiro feedback difícil dado, e as técnicas que você praticou em exercício e em missão." />
    </div>
  );
}
