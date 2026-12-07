"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { novoId, useLider } from "@/components/app/lider-provider";
import { CenarioPlayer } from "@/components/cenario/player";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { cenarioOnboarding } from "@/lib/content";
import type { Caminho } from "@/lib/cenario";

export default function Desafio() {
  const lider = useLider();
  const router = useRouter();
  const [comecou, setComecou] = useState(false);
  const { salvarTentativa } = lider;

  const concluir = useCallback(
    (caminho: Caminho, finalId: string) => {
      salvarTentativa({ id: novoId(), cenarioId: cenarioOnboarding.id, caminho, finalId, feitaEm: new Date().toISOString() });
    },
    [salvarTentativa],
  );

  return (
    <OnboardingShell passo={3}>
      {!comecou ? (
        <>
          <p className="text-sm font-medium text-primaria">Primeiro desafio · cerca de 3 minutos</p>
          <h1 className="mt-2 text-3xl">{cenarioOnboarding.title}</h1>
          <p className="mt-3 text-lg text-texto-suave">{cenarioOnboarding.subtitle}.</p>
          <p className="mt-6">
            É assim que o curso funciona: uma situação real, escolhas sem resposta óbvia e a consequência de cada uma para o
            time, para o resultado e para a confiança em você. Não existe nota aqui, só aprendizado.
          </p>
          <p className="mt-4 text-texto-suave">
            Você lidera o time de Pagamentos há 3 semanas. O Bruno é o dev mais sênior, a Letícia é dona da migração, o Caio
            é júnior e a Fernanda é a PM.
          </p>
          <Button className="mt-8" tamanho="grande" onClick={() => setComecou(true)}>
            Começar o desafio
          </Button>
        </>
      ) : (
        <CenarioPlayer
          cenario={cenarioOnboarding}
          onConcluir={concluir}
          rodape={
            <Button tamanho="grande" onClick={() => router.push("/comecar/carta")}>
              Continuar
            </Button>
          }
        />
      )}
    </OnboardingShell>
  );
}
