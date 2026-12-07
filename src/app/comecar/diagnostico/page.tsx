"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { diagnostico, nomeCompetencia } from "@/lib/content";
import { calcularNotas, competenciasOrdenadas, type Respostas } from "@/lib/diagnostico";
import { cn } from "@/lib/utils";

export default function Diagnostico() {
  const lider = useLider();
  const router = useRouter();
  const existente = lider.diagnosticos.find((d) => d.momento === "inicio");
  const [respostas, setRespostas] = useState<Respostas>({});
  const [indice, setIndice] = useState(0);
  const [verResultado, setVerResultado] = useState(false);
  const perguntas = diagnostico.perguntas;

  if (existente || verResultado) {
    const notas = existente?.notas ?? calcularNotas(perguntas, respostas);
    const ordem = competenciasOrdenadas(notas);
    const fortes = ordem.slice(-2).reverse();
    const crescer = ordem.slice(0, 2);
    return (
      <OnboardingShell passo={1}>
        <h1 className="text-3xl">Seu radar de liderança hoje</h1>
        <p className="mt-3 text-texto-suave">
          É uma fotografia da sua autopercepção, não uma nota. Você vai refazer o diagnóstico no meio e no fim do curso para
          ver o que mudou.
        </p>
        <Card className="mt-6">
          <RadarLideranca series={[{ nome: "Início", notas }]} />
        </Card>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Card>
            <p className="text-sm font-semibold text-apoio">Onde você já se apoia</p>
            <ul className="mt-2 space-y-1">
              {fortes.map((c) => (
                <li key={c}>
                  {nomeCompetencia[c]} <span className="text-texto-suave">({notas[c]})</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="text-sm font-semibold text-primaria">Onde há mais espaço para crescer</p>
            <ul className="mt-2 space-y-1">
              {crescer.map((c) => (
                <li key={c}>
                  {nomeCompetencia[c]} <span className="text-texto-suave">({notas[c]})</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <Button className="mt-8" tamanho="grande" onClick={() => router.push("/comecar/contexto")}>
          Continuar
        </Button>
      </OnboardingShell>
    );
  }

  const p = perguntas[indice];
  const responder = async (valor: number) => {
    const novas = { ...respostas, [p.id]: valor };
    setRespostas(novas);
    if (indice < perguntas.length - 1) {
      setIndice(indice + 1);
      return;
    }
    await lider.salvarDiagnostico({
      momento: "inicio",
      respostas: novas,
      notas: calcularNotas(perguntas, novas),
      feitoEm: new Date().toISOString(),
    });
    setVerResultado(true);
  };

  return (
    <OnboardingShell passo={1}>
      {indice === 0 && <p className="mb-6 rounded-md bg-superficie-2 p-4 text-texto-suave">{diagnostico.instrucao}</p>}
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
    </OnboardingShell>
  );
}
