"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { EscolhaUnica } from "@/components/ui/escolha-unica";
import { opcoesContexto as o } from "@/lib/content";

type Campos = "tamanhoTime" | "senioridade" | "modalidade" | "agentesIA" | "maiorMedo" | "maiorDesafio";

export default function Contexto() {
  const lider = useLider();
  const router = useRouter();
  const [v, setV] = useState<Partial<Record<Campos, string>>>(() => ({
    tamanhoTime: lider.perfil?.tamanhoTime,
    senioridade: lider.perfil?.senioridade,
    modalidade: lider.perfil?.modalidade,
    agentesIA: lider.perfil?.agentesIA,
    maiorMedo: lider.perfil?.maiorMedo,
    maiorDesafio: lider.perfil?.maiorDesafio,
  }));
  const set = (k: Campos) => (valor: string) => setV((x) => ({ ...x, [k]: valor }));
  const completo = (["tamanhoTime", "senioridade", "modalidade", "agentesIA", "maiorMedo", "maiorDesafio"] as const).every(
    (k) => v[k],
  );

  return (
    <OnboardingShell passo={2}>
      <h1 className="text-3xl">Conte um pouco sobre o seu time</h1>
      <p className="mt-3 text-texto-suave">Isso ajusta os exemplos e a ordem sugerida dos módulos. Fica só neste navegador.</p>
      <form
        className="mt-8 space-y-8"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!completo) return;
          await lider.atualizarPerfil(v);
          router.push("/comecar/desafio");
        }}
      >
        <EscolhaUnica nome="tamanho" legenda="Quantas pessoas você lidera?" opcoes={o.tamanhoTime} valor={v.tamanhoTime} onChange={set("tamanhoTime")} />
        <EscolhaUnica nome="senioridade" legenda="O time é mais…" opcoes={o.senioridade} valor={v.senioridade} onChange={set("senioridade")} colunas={3} />
        <EscolhaUnica nome="modalidade" legenda="Como o time trabalha?" opcoes={o.modalidade} valor={v.modalidade} onChange={set("modalidade")} colunas={3} />
        <EscolhaUnica nome="agentes" legenda="O time já trabalha com agentes de IA?" opcoes={o.agentesIA} valor={v.agentesIA} onChange={set("agentesIA")} colunas={3} />
        <EscolhaUnica nome="medo" legenda="Qual é o seu maior medo hoje como líder?" opcoes={o.medos} valor={v.maiorMedo} onChange={set("maiorMedo")} colunas={1} />
        <EscolhaUnica nome="desafio" legenda="E o seu maior desafio nesta semana?" opcoes={o.desafios} valor={v.maiorDesafio} onChange={set("maiorDesafio")} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" tamanho="grande" disabled={!completo}>
            Continuar
          </Button>
          {!completo && <p className="text-sm text-texto-suave">Responda as 6 perguntas para seguir.</p>}
        </div>
      </form>
    </OnboardingShell>
  );
}
