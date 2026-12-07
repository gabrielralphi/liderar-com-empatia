"use client";
import Link from "next/link";
import { Flame, Lock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { EmBreve } from "@/components/app/em-breve";
import { Card, Rotulo } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { modulos } from "@/lib/content";
import { dataReaberturaCarta } from "@/lib/onboarding";
import { sequenciaAtual } from "@/lib/sequencia";

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function Hoje() {
  const lider = useLider();
  const proximo = modulos.find((m) => m.id === lider.perfil?.trilha?.[0]?.moduloId) ?? modulos[0];
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const seq = sequenciaAtual(lider.diasAtivos);
  const reabre = dataReaberturaCarta(lider.perfil!.iniciadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">{saudacao()}.</h1>
        <p className="mt-2 text-texto-suave">Uma coisa por dia já muda a semana do seu time.</p>
      </div>

      <Card>
        <Rotulo>Próximo passo</Rotulo>
        <p className="mt-2 font-serif text-2xl font-semibold">
          Módulo {proximo.numero} · {proximo.titulo}
        </p>
        <p className="mt-1 text-texto-suave">{proximo.promessa}</p>
        <p className="mt-4 text-sm text-texto-suave">
          As lições começam a ser liberadas na Fase 2. Enquanto isso, a sua trilha completa está em{" "}
          <Link href="/trilha" className="font-medium text-primaria underline underline-offset-4">
            Trilha
          </Link>
          .
        </p>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <Rotulo>Sequência</Rotulo>
          <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">
            <Flame aria-hidden className="size-6 text-primaria" />
            {seq} {seq === 1 ? "dia" : "dias"}
          </p>
          <p className="mt-1 text-sm text-texto-suave">Dias seguidos com o curso aberto. Fim de semana não quebra a sequência.</p>
        </Card>
        <Card>
          <Rotulo>Sua carta</Rotulo>
          <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">
            <Lock aria-hidden className="size-5 text-apoio" />
            Fechada até {reabre}
          </p>
          <p className="mt-1 text-sm text-texto-suave">Você relê no Módulo 12.</p>
        </Card>
      </div>

      <EmBreve fase={3} titulo="Missão da semana" texto="Cada módulo termina com uma ação real para fazer no seu time. Ela vai aparecer aqui, com um espaço para anotar o que você aprendeu." />

      {inicio && (
        <Card>
          <Rotulo>Seu radar de liderança</Rotulo>
          <RadarLideranca series={[{ nome: "Início", notas: inicio.notas }]} altura={260} />
          <Link href="/progresso" className="text-sm font-medium text-primaria underline underline-offset-4">
            Ver progresso
          </Link>
        </Card>
      )}
    </div>
  );
}
