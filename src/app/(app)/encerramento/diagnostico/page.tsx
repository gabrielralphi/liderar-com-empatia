"use client";
import Link from "next/link";
import { useLider } from "@/components/app/lider-provider";
import { ComparacaoRadar } from "@/components/app/comparacao-radar";
import { QuestionarioDiagnostico } from "@/components/app/questionario-diagnostico";
import { VoltarEncerramento } from "@/components/app/voltar-encerramento";
import { Button } from "@/components/ui/button";
import { diagnostico } from "@/lib/content";
import { calcularNotas } from "@/lib/diagnostico";
import type { MomentoDiagnostico } from "@/lib/storage";

const ordem: MomentoDiagnostico[] = ["inicio", "meio", "fim"];

export default function DiagnosticoFinal() {
  const lider = useLider();
  const fim = lider.diagnosticos.find((d) => d.momento === "fim");
  const medicoes = ordem.map((m) => lider.diagnosticos.find((d) => d.momento === m)).filter((d) => d !== undefined);

  return (
    <div className="space-y-6">
      <VoltarEncerramento />
      <div>
        <p className="text-sm font-medium text-primaria">Encerramento</p>
        <h1 className="mt-1 text-3xl">Diagnóstico final</h1>
      </div>
      {fim ? (
        <>
          <p className="text-texto-suave">
            {medicoes.length > 2 ? "O início, o meio e o fim do curso, um sobre o outro." : "O início e o fim do curso, um sobre o outro."}
          </p>
          <ComparacaoRadar medicoes={medicoes} />
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/encerramento/carta">Reler a carta do primeiro dia</Link>
            </Button>
            <Button asChild variant="secundaria">
              <Link href="/encerramento">Voltar ao encerramento</Link>
            </Button>
          </div>
        </>
      ) : (
        <QuestionarioDiagnostico
          instrucao="As mesmas perguntas do primeiro dia, pela última vez no curso. Responda pelo que você fez nas últimas semanas com o seu time, e não pelo que sabe que deveria fazer. Uma nota honesta vale mais que uma nota alta."
          onConcluir={(respostas) =>
            lider.salvarDiagnostico({
              momento: "fim",
              respostas,
              notas: calcularNotas(diagnostico.perguntas, respostas),
              feitoEm: new Date().toISOString(),
            })
          }
        />
      )}
    </div>
  );
}
