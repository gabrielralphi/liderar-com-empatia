"use client";
import { Lock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { EmBreve } from "@/components/app/em-breve";
import { Card } from "@/components/ui/card";
import { dataReaberturaCarta } from "@/lib/onboarding";
import { formatarData } from "@/lib/utils";

export default function Diario() {
  const lider = useLider();
  const carta = lider.diario.find((e) => e.tipo === "carta");
  const reabre = dataReaberturaCarta(lider.perfil!.iniciadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Diário</h1>
      {carta && (
        <Card>
          <p className="flex items-center gap-2 font-semibold">
            <Lock aria-hidden className="size-4 text-apoio" />
            Carta para daqui a 90 dias
          </p>
          <p className="mt-1 text-texto-suave">
            Escrita em {formatarData(carta.criadaEm)}. Fica fechada até {reabre}.
          </p>
        </Card>
      )}
      <EmBreve
        fase={3}
        titulo="Suas reflexões, pesquisáveis e exportáveis"
        texto="Depois de cada módulo você responde algumas perguntas de reflexão e registra o que aprendeu nas missões. Tudo fica aqui, com busca e exportação em Markdown ou PDF."
      />
    </div>
  );
}
