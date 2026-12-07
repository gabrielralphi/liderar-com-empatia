"use client";
import Link from "next/link";
import { Flame, Lock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { Card, Rotulo } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { Button } from "@/components/ui/button";
import { conteudos, modulos } from "@/lib/content";
import { progressoModulo, proximaLicao } from "@/lib/progresso";
import { dataReaberturaCarta } from "@/lib/onboarding";
import { sequenciaAtual } from "@/lib/sequencia";

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function Hoje() {
  const lider = useLider();
  // Primeiro módulo da trilha que já tem conteúdo e ainda não foi concluído.
  const ordem = lider.perfil?.trilha?.map((t) => t.moduloId) ?? modulos.map((m) => m.id);
  const proximoId = ordem.find((id) => conteudos[id] && progressoModulo(conteudos[id], lider.progresso, lider.missoes) < 1);
  const proximo = modulos.find((m) => m.id === proximoId);
  const licao = proximo ? proximaLicao(conteudos[proximo.id], lider.progresso, lider.missoes) : null;
  const missaoAberta = lider.missoes.find((m) => m.status !== "feita");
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
        {proximo && licao ? (
          <>
            <p className="mt-2 font-serif text-2xl font-semibold">{licao.titulo}</p>
            <p className="mt-1 text-texto-suave">
              Módulo {proximo.numero} · {proximo.titulo} · {licao.duracaoMin} min
            </p>
            <Button asChild className="mt-4">
              <Link href={`/trilha/${proximo.id}/${licao.id}`}>Continuar</Link>
            </Button>
          </>
        ) : (
          <p className="mt-2 text-texto-suave">
            Você fez tudo o que já está disponível. Os próximos módulos chegam em breve; veja a{" "}
            <Link href="/trilha" className="font-medium text-primaria underline underline-offset-4">
              Trilha
            </Link>
            .
          </p>
        )}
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

      {missaoAberta ? (
        <Card className="border-primaria/40">
          <Rotulo>Missão da semana</Rotulo>
          <p className="mt-2 font-serif text-xl font-semibold">
            {conteudos[missaoAberta.moduloId]?.licoes.find((l) => l.id === missaoAberta.missaoId)?.titulo}
          </p>
          <p className="mt-1 text-sm text-texto-suave">
            {missaoAberta.passos.filter(Boolean).length} de {missaoAberta.passos.length} passos
            {missaoAberta.status === "adiada" && " · adiada uma vez"}
          </p>
          <Button asChild variant="secundaria" className="mt-4">
            <Link href={`/trilha/${missaoAberta.moduloId}/${missaoAberta.missaoId}`}>Abrir a missão</Link>
          </Button>
        </Card>
      ) : null}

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
