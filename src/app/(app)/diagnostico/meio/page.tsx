"use client";
import Link from "next/link";
import { useLider } from "@/components/app/lider-provider";
import { ComparacaoRadar } from "@/components/app/comparacao-radar";
import { QuestionarioDiagnostico } from "@/components/app/questionario-diagnostico";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { conteudos, diagnostico } from "@/lib/content";
import { calcularNotas } from "@/lib/diagnostico";
import { MODULOS_PARA_RADAR_DO_MEIO, modulosConcluidos } from "@/lib/progresso";

export default function RadarDoMeio() {
  const lider = useLider();
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const meio = lider.diagnosticos.find((d) => d.momento === "meio");
  const feitos = modulosConcluidos(conteudos, lider.progresso, lider.missoes).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primaria">Meio do curso</p>
        <h1 className="mt-1 text-3xl">Radar do meio</h1>
      </div>
      {meio && inicio ? (
        <>
          <p className="text-texto-suave">Seu radar de hoje sobre o do primeiro dia. As mesmas perguntas, alguns módulos depois.</p>
          <ComparacaoRadar antes={inicio} depois={meio} />
          <Button asChild variant="secundaria">
            <Link href="/progresso">Ver todo o progresso</Link>
          </Button>
        </>
      ) : feitos < MODULOS_PARA_RADAR_DO_MEIO ? (
        <Card>
          <p>
            O radar do meio abre depois de {MODULOS_PARA_RADAR_DO_MEIO} módulos concluídos. Você concluiu {feitos}.
          </p>
          <Button asChild className="mt-4">
            <Link href="/hoje">Voltar para Hoje</Link>
          </Button>
        </Card>
      ) : (
        <QuestionarioDiagnostico
          instrucao="As mesmas perguntas do primeiro dia. Responda pensando no que você fez nas últimas semanas, e não no que aprendeu que deveria fazer."
          onConcluir={(respostas) =>
            lider.salvarDiagnostico({
              momento: "meio",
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
