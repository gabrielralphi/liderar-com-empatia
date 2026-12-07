"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock, MessageCircle, Route, Target } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { OnboardingShell } from "@/components/onboarding/shell";
import { Button } from "@/components/ui/button";
import { proximoPasso, passosOnboarding } from "@/lib/onboarding";

const promessas = [
  { icone: Target, texto: "Trocar \"quem resolve tudo\" por \"quem faz o time resolver\"." },
  { icone: MessageCircle, texto: "Conduzir 1:1s, feedbacks e conflitos com empatia e clareza." },
  { icone: Route, texto: "Sair com um plano 30-60-90 aplicado ao seu time de verdade." },
];

export default function BoasVindas() {
  const lider = useLider();
  const router = useRouter();
  const passo = lider.carregado ? proximoPasso(lider) : null;

  useEffect(() => {
    if (passo === 6) router.replace("/hoje");
  }, [passo, router]);

  if (passo === null || passo === 6) return <div className="min-h-dvh" aria-busy="true" />;

  const continuar = passo > 0;

  return (
    <OnboardingShell passo={0}>
      <p className="text-sm font-medium text-primaria">Para quem acabou de virar líder de tecnologia</p>
      <h1 className="mt-3 text-3xl sm:text-[2.75rem]">Seus primeiros 90 dias liderando, com empatia e clareza.</h1>
      <p className="mt-5 text-lg text-texto-suave">
        Você é bom tecnicamente. Agora o trabalho é outro: fazer o time resolver. Este curso te ajuda a fazer essa virada
        na prática, no seu time real.
      </p>
      <ul className="mt-8 space-y-4">
        {promessas.map(({ icone: Icone, texto }) => (
          <li key={texto} className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primaria-suave text-primaria">
              <Icone aria-hidden className="size-5" />
            </span>
            <span className="pt-1.5">{texto}</span>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex items-center gap-2 text-texto-suave">
        <Clock aria-hidden className="size-4" />
        12 módulos, 15 a 25 minutos por dia. Começar leva uns 5 minutos.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button
          tamanho="grande"
          onClick={async () => {
            if (!lider.perfil) await lider.salvarPerfil({ iniciadoEm: new Date().toISOString() });
            router.push(continuar ? passosOnboarding[passo].rota : "/comecar/diagnostico");
          }}
        >
          {continuar ? "Continuar de onde parei" : "Começar o diagnóstico"}
        </Button>
        {!continuar && <p className="text-sm text-texto-suave">12 perguntas rápidas sobre como você lidera hoje.</p>}
      </div>
    </OnboardingShell>
  );
}
