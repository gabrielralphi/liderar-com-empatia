"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { diagnostico, nomeCompetencia } from "@/lib/content";
import { calcularNotas, competenciasOrdenadas, type Respostas } from "@/lib/diagnostico";
import { QuestionarioDiagnostico } from "@/components/app/questionario-diagnostico";

export default function Diagnostico() {
  const lider = useLider();
  const router = useRouter();
  const existente = lider.diagnosticos.find((d) => d.momento === "inicio");
  const [respostas, setRespostas] = useState<Respostas>({});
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

  return (
    <OnboardingShell passo={1}>
      <QuestionarioDiagnostico
        onConcluir={async (novas) => {
          setRespostas(novas);
          await lider.salvarDiagnostico({
            momento: "inicio",
            respostas: novas,
            notas: calcularNotas(perguntas, novas),
            feitoEm: new Date().toISOString(),
          });
          setVerResultado(true);
        }}
      />
    </OnboardingShell>
  );
}
