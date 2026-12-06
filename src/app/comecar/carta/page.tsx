"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { novoId, useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { dataReaberturaCarta } from "@/lib/onboarding";

const PERGUNTA = "Que líder eu quero ser daqui a 90 dias?";
const MINIMO = 40;

export default function Carta() {
  const lider = useLider();
  const router = useRouter();
  const existente = lider.diario.find((e) => e.tipo === "carta");
  const [texto, setTexto] = useState("");
  // O perfil sempre existe neste passo (a moldura do onboarding garante); antes de carregar, nada é mostrado.
  const reabre = lider.perfil
    ? dataReaberturaCarta(lider.perfil.iniciadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })
    : "";

  if (existente) {
    return (
      <OnboardingShell passo={4}>
        <h1 className="text-3xl">Carta guardada</h1>
        <p className="mt-4 flex items-start gap-3 text-lg">
          <Lock aria-hidden className="mt-1.5 size-5 shrink-0 text-apoio" />
          Ela fica fechada até {reabre}, no último módulo. Aí você relê o que escreveu hoje e compara com quem você se tornou.
        </p>
        <Button className="mt-8" tamanho="grande" onClick={() => router.push("/comecar/trilha")}>
          Ver minha trilha
        </Button>
      </OnboardingShell>
    );
  }

  const faltam = Math.max(0, MINIMO - texto.trim().length);
  return (
    <OnboardingShell passo={4}>
      <h1 className="text-3xl">Uma carta para você, daqui a 90 dias</h1>
      <p className="mt-3 text-texto-suave">
        Escreva para a pessoa que você vai ser no fim do curso. Como você quer que o time descreva a sua liderança? O que
        você quer ter parado de fazer? Ninguém além de você vai ler.
      </p>
      <form
        className="mt-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (faltam > 0) return;
          const agora = new Date().toISOString();
          await lider.salvarEntrada({ id: novoId(), tipo: "carta", pergunta: PERGUNTA, texto: texto.trim(), criadaEm: agora, editadaEm: agora });
        }}
      >
        <label htmlFor="carta" className="font-serif text-xl font-semibold">
          {PERGUNTA}
        </label>
        <Textarea
          id="carta"
          className="mt-3 min-h-56"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Daqui a 90 dias, eu quero…"
          aria-describedby="carta-ajuda"
        />
        <p id="carta-ajuda" className="mt-2 text-sm text-texto-suave">
          {faltam > 0 ? `Escreva pelo menos mais ${faltam} caracteres.` : `A carta fica fechada até ${reabre}.`}
        </p>
        <Button type="submit" className="mt-6" tamanho="grande" disabled={faltam > 0}>
          Guardar a carta
        </Button>
      </form>
    </OnboardingShell>
  );
}
