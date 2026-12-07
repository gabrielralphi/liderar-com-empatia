"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useLider } from "@/components/app/lider-provider";
import { Progresso } from "@/components/ui/progress";
import { passosOnboarding, proximoPasso } from "@/lib/onboarding";

/**
 * Moldura comum dos passos do onboarding. Garante a ordem: quem chega a um passo
 * sem ter feito os anteriores volta para o primeiro que falta.
 */
export function OnboardingShell({ passo, children }: { passo: number; children: React.ReactNode }) {
  const lider = useLider();
  const router = useRouter();
  const titulo = useRef<HTMLDivElement>(null);
  const falta = lider.carregado ? proximoPasso(lider) : null;
  const bloqueado = falta !== null && falta < passo;

  useEffect(() => {
    if (bloqueado) router.replace(passosOnboarding[falta!].rota);
  }, [bloqueado, falta, router]);

  if (!lider.carregado || bloqueado) {
    return <div className="min-h-dvh" aria-busy="true" />;
  }

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-2xl items-center gap-4 px-5 pt-5">
        <p className="whitespace-nowrap font-serif text-base font-semibold sm:text-lg">Liderar com Empatia</p>
        <div className="ml-auto flex w-28 flex-col gap-1.5 sm:w-40">
          <p className="whitespace-nowrap text-right text-sm text-texto-suave">
            Passo {passo + 1} de {passosOnboarding.length}
          </p>
          <Progresso valor={((passo + 1) / passosOnboarding.length) * 100} rotulo={`Onboarding, passo ${passo + 1} de 6`} />
        </div>
      </header>
      <main id="conteudo" ref={titulo} className="animar-entrada mx-auto max-w-2xl px-5 pb-16 pt-8 sm:pt-12">
        {children}
      </main>
    </div>
  );
}
