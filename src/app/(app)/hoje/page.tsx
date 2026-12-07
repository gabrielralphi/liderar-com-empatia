"use client";
import Link from "next/link";
import { Flame, Lock, MailOpen } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { Card, Rotulo } from "@/components/ui/card";
import { RadarLideranca } from "@/components/ui/radar";
import { Button } from "@/components/ui/button";
import { conteudos, modulos, simuladoFinal } from "@/lib/content";
import { cartaAberta, certificadoLiberado, etapasEncerramento } from "@/lib/encerramento";
import { MODULOS_PARA_RADAR_DO_MEIO, moduloFinalLiberado, modulosConcluidos, progressoModulo, proximaLicao } from "@/lib/progresso";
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
  const finalLiberado = moduloFinalLiberado(conteudos, lider.progresso, lider.missoes);
  const proximoId = ordem.find(
    (id) => conteudos[id] && (id !== "m12" || finalLiberado) && progressoModulo(conteudos[id], lider.progresso, lider.missoes) < 1,
  );
  const proximo = modulos.find((m) => m.id === proximoId);
  const licao = proximo ? proximaLicao(conteudos[proximo.id], lider.progresso, lider.missoes) : null;
  const missaoAberta = lider.missoes.find((m) => m.status !== "feita");
  const etapas = etapasEncerramento(lider, conteudos, simuladoFinal.questoes);
  const etapasFeitas = etapas.filter((e) => e.feita).length;
  const certificado = certificadoLiberado(lider, conteudos, simuladoFinal.questoes);
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const meio = lider.diagnosticos.find((d) => d.momento === "meio");
  const pedeRadarDoMeio = !meio && modulosConcluidos(conteudos, lider.progresso, lider.missoes).length >= MODULOS_PARA_RADAR_DO_MEIO;
  const seq = sequenciaAtual(lider.diasAtivos);
  const reabre = dataReaberturaCarta(lider.perfil!.iniciadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">{saudacao()}.</h1>
        <p className="mt-2 text-texto-suave">Uma coisa por dia já muda a semana do seu time.</p>
      </div>

      {finalLiberado && (
        <Card className="border-2 border-primaria">
          <Rotulo>Encerramento</Rotulo>
          {certificado ? (
            <>
              <p className="mt-2 font-serif text-2xl font-semibold">Você concluiu o curso.</p>
              <p className="mt-1 text-texto-suave">O certificado, o seu plano 30-60-90 e o antes e depois estão no encerramento.</p>
            </>
          ) : (
            <>
              <p className="mt-2 font-serif text-2xl font-semibold">A reta final</p>
              <p className="mt-1 text-texto-suave">
                {etapasFeitas} de {etapas.length} etapas do encerramento feitas. Próxima: {etapas.find((e) => !e.feita)?.titulo.toLowerCase()}.
              </p>
            </>
          )}
          <Button asChild className="mt-4">
            <Link href="/encerramento">{certificado ? "Ver o encerramento" : "Continuar o encerramento"}</Link>
          </Button>
        </Card>
      )}

      {pedeRadarDoMeio && (
        <Card className="border-2 border-primaria">
          <Rotulo>Meio do caminho</Rotulo>
          <p className="mt-2 font-serif text-2xl font-semibold">Hora do radar do meio</p>
          <p className="mt-1 text-texto-suave">
            Você concluiu {MODULOS_PARA_RADAR_DO_MEIO} módulos. Refaça o diagnóstico (3 minutos) e veja o seu radar de hoje sobre o do
            primeiro dia.
          </p>
          <Button asChild className="mt-4">
            <Link href="/diagnostico/meio">Refazer o diagnóstico</Link>
          </Button>
        </Card>
      )}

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
            Você concluiu tudo o que está disponível agora. Que tal refazer um simulado buscando outro final, ou rever uma técnica na{" "}
            <Link href="/biblioteca" className="font-medium text-primaria underline underline-offset-4">
              Biblioteca
            </Link>
            ?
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
          {cartaAberta(lider.perfil, finalLiberado) ? (
            <>
              <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">
                <MailOpen aria-hidden className="size-5 text-apoio" />
                Pronta para reler
              </p>
              <Link href="/encerramento/carta" className="mt-1 inline-block text-sm font-medium text-primaria underline underline-offset-4">
                Abrir a carta
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">
                <Lock aria-hidden className="size-5 text-apoio" />
                Fechada até {reabre}
              </p>
              <p className="mt-1 text-sm text-texto-suave">Ou até você chegar ao encerramento do curso.</p>
            </>
          )}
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
          <RadarLideranca
            series={[{ nome: "Início", notas: inicio.notas }, ...(meio ? [{ nome: "Meio", notas: meio.notas }] : [])]}
            altura={260}
          />
          <Link href="/progresso" className="text-sm font-medium text-primaria underline underline-offset-4">
            Ver progresso
          </Link>
        </Card>
      )}
    </div>
  );
}
