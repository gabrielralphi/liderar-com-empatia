"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { VoltarEncerramento } from "@/components/app/voltar-encerramento";
import { Alternativa, type EstadoAlternativa } from "@/components/ui/alternativa";
import { Button } from "@/components/ui/button";
import { Card, Rotulo } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Progresso } from "@/components/ui/progress";
import { RadarLideranca } from "@/components/ui/radar";
import { competencias, modulos, nomeCompetencia, simuladoFinal, tecnicaPorId } from "@/lib/content";
import { CONTEXTO_SIMULADO_FINAL, reforcoPorCompetencia, relatorioSimulado } from "@/lib/encerramento";
import { cn } from "@/lib/utils";

const letras = ["A", "B", "C", "D"];
const questoes = simuladoFinal.questoes;

function Relatorio({ onRefazer }: { onRefazer: () => void }) {
  const lider = useLider();
  const r = relatorioSimulado(questoes, lider.respostas);
  const fim = lider.diagnosticos.find((d) => d.momento === "fim");
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const autoavaliacao = fim ?? inicio;
  return (
    <div className="space-y-6">
      <Card>
        <Rotulo>Resultado</Rotulo>
        <p className="mt-2 font-serif text-4xl font-semibold">
          {r.acertos} de {r.total}
        </p>
        <p className="mt-1 text-texto-suave">
          {r.nota >= 85
            ? "Você domina os conceitos e escolhe bem nas situações difíceis."
            : r.nota >= 65
              ? "Uma boa base. As competências abaixo de 75 merecem uma segunda olhada."
              : "Há caminhos a revisitar. O relatório abaixo mostra por onde começar."}
        </p>
      </Card>

      <Card>
        <h2 className="text-xl">Por competência</h2>
        <ul className="mt-4 space-y-4">
          {r.porCompetencia.map((c) => (
            <li key={c.competencia}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{nomeCompetencia[c.competencia]}</span>
                <span className="tabular-nums text-texto-suave">
                  {c.acertos} de {c.total}
                </span>
              </div>
              <Progresso valor={c.nota} rotulo={`${nomeCompetencia[c.competencia]}: ${c.nota}%`} className="mt-1" />
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-xl">No radar</h2>
        <p className="mt-1 text-sm text-texto-suave">
          O simulado mede o que você sabe escolher. O diagnóstico mede o que você diz que faz. A distância entre os dois é um bom
          assunto para a próxima reflexão.
        </p>
        <RadarLideranca
          series={[
            { nome: "Simulado final", notas: r.notas },
            ...(autoavaliacao ? [{ nome: fim ? "Diagnóstico final" : "Diagnóstico inicial", notas: autoavaliacao.notas }] : []),
          ]}
        />
      </Card>

      {r.reforcar.length > 0 && (
        <Card>
          <h2 className="text-xl">Para reforçar</h2>
          <ul className="mt-3 space-y-4">
            {r.reforcar.slice(0, 3).map((c) => {
              const mods = reforcoPorCompetencia[c].modulos.map((id) => modulos.find((m) => m.id === id)!);
              const tecs = reforcoPorCompetencia[c].tecnicas.map((id) => tecnicaPorId[id]);
              return (
                <li key={c}>
                  <p className="font-semibold">{nomeCompetencia[c]}</p>
                  <p className="text-sm text-texto-suave">{competencias.find((x) => x.id === c)?.descricao}</p>
                  <p className="mt-1 text-sm">
                    Reveja{" "}
                    {mods.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && " e "}
                        <Link href={`/trilha/${m.id}`} className="text-primaria underline underline-offset-4">
                          Módulo {m.numero}
                        </Link>
                      </span>
                    ))}
                    {tecs.length > 0 && (
                      <>
                        {", e os cards "}
                        {tecs.map((t, i) => (
                          <span key={t.id}>
                            {i > 0 && " e "}
                            <Link href={`/biblioteca/${t.id}`} className="text-primaria underline underline-offset-4">
                              {t.nome}
                            </Link>
                          </span>
                        ))}
                      </>
                    )}
                    .
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/encerramento">Voltar ao encerramento</Link>
        </Button>
        <Button variant="secundaria" onClick={onRefazer}>
          <RotateCcw aria-hidden /> Refazer o simulado
        </Button>
      </div>
    </div>
  );
}

export default function SimuladoFinal() {
  const lider = useLider();
  const ja = relatorioSimulado(questoes, lider.respostas);
  const primeiraPendente = questoes.findIndex((q) => !lider.respostas.some((r) => r.contexto === CONTEXTO_SIMULADO_FINAL && r.questaoId === q.id));
  const [fase, setFase] = useState<"inicio" | "questoes" | "relatorio">(ja.concluido ? "relatorio" : "inicio");
  const [indice, setIndice] = useState(Math.max(0, primeiraPendente));
  const [escolhas, setEscolhas] = useState<Record<string, number>>({});

  const q = questoes[indice];
  const escolha = escolhas[q.id];
  const respondida = escolha !== undefined;
  const estadoDe = (i: number): EstadoAlternativa => {
    if (!respondida) return "padrao";
    if (q.alternativas[i].correta) return "boa";
    if (i === escolha) return "ruim";
    return "esmaecida";
  };

  const responder = (i: number) => {
    setEscolhas({ ...escolhas, [q.id]: i });
    lider.salvarResposta({
      id: `${CONTEXTO_SIMULADO_FINAL}:${q.id}`,
      questaoId: q.id,
      contexto: CONTEXTO_SIMULADO_FINAL,
      alternativa: i,
      correta: q.alternativas[i].correta,
      respondidaEm: new Date().toISOString(),
    });
  };

  const avancar = () => {
    if (indice < questoes.length - 1) {
      setIndice(indice + 1);
      window.scrollTo({ top: 0 });
    } else setFase("relatorio");
  };

  return (
    <div className="space-y-6">
      <VoltarEncerramento />
      <h1 className="text-3xl">{simuladoFinal.titulo}</h1>

      {fase === "relatorio" ? (
        <Relatorio
          onRefazer={() => {
            setEscolhas({});
            setIndice(0);
            setFase("questoes");
          }}
        />
      ) : fase === "inicio" ? (
        <Card>
          <Md className="text-lg">{simuladoFinal.instrucao}</Md>
          <p className="mt-3 text-sm text-texto-suave">Leva cerca de 20 minutos. Você pode sair e voltar: as respostas ficam salvas.</p>
          <Button className="mt-5" tamanho="grande" onClick={() => setFase("questoes")}>
            {primeiraPendente > 0 ? `Continuar da questão ${primeiraPendente + 1}` : "Começar"}
          </Button>
        </Card>
      ) : (
        <div key={q.id} className="animar-entrada">
          <div className="flex items-center gap-3">
            <Progresso valor={(indice / questoes.length) * 100} rotulo={`Questão ${indice + 1} de ${questoes.length}`} />
            <p className="shrink-0 text-sm text-texto-suave">
              {indice + 1} de {questoes.length}
            </p>
          </div>
          <p className="mt-6 text-sm font-medium text-primaria">
            {nomeCompetencia[q.competencia]} · {q.tipo === "cenario" ? "Situação" : "Conceito"}
          </p>
          {q.contexto && <p className="mt-2 rounded-md bg-superficie-2 p-4 leading-relaxed">{q.contexto}</p>}
          <p className="mt-4 font-serif text-2xl font-semibold leading-snug">{q.enunciado}</p>
          <div className="mt-4 space-y-2">
            {q.alternativas.map((a, i) => (
              <div key={a.texto}>
                <Alternativa letra={letras[i]} texto={a.texto} estado={estadoDe(i)} disabled={respondida} onClick={() => responder(i)} />
                {respondida && (i === escolha || a.correta) && (
                  <div className={cn("animar-entrada px-4 pt-2 pb-1 text-sm", i === escolha || a.correta ? "text-texto" : "text-texto-suave")}>
                    {i === escolha && <span className="font-semibold">Sua escolha. </span>}
                    <Md>{a.explicacao}</Md>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Button className="mt-6" disabled={!respondida} onClick={avancar}>
            {indice < questoes.length - 1 ? "Próxima questão" : "Ver o relatório"} <ArrowRight aria-hidden />
          </Button>
        </div>
      )}
    </div>
  );
}
