"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { ListaTrilha } from "@/components/app/lista-trilha";
import { modulos, nomeCompetencia } from "@/lib/content";
import { recomendarTrilha } from "@/lib/trilha";

export default function Trilha() {
  const lider = useLider();
  const router = useRouter();
  const inicio = lider.diagnosticos.find((d) => d.momento === "inicio");
  const trilha = useMemo(
    () =>
      lider.perfil?.trilha ??
      (inicio ? recomendarTrilha(modulos, inicio.notas, lider.perfil ?? {}, nomeCompetencia) : []),
    [lider.perfil, inicio],
  );

  return (
    <OnboardingShell passo={5}>
      <h1 className="text-3xl">Sua trilha recomendada</h1>
      <p className="mt-3 text-texto-suave">
        Montada a partir do seu diagnóstico e do desafio que você contou. Todos os módulos ficam abertos: a ordem é uma
        sugestão. Só o último espera você passar pelos outros.
      </p>
      <ListaTrilha trilha={trilha} className="mt-8" />
      <Button
        className="mt-8"
        tamanho="grande"
        onClick={async () => {
          await lider.atualizarPerfil({ trilha, onboardingConcluidoEm: new Date().toISOString() });
          router.push("/hoje");
        }}
      >
        Começar minha jornada
      </Button>
    </OnboardingShell>
  );
}
