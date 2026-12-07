"use client";
import { Lock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { EmBreve } from "@/components/app/em-breve";
import { Card } from "@/components/ui/card";
import { modulos } from "@/lib/content";
import { dataReaberturaCarta } from "@/lib/onboarding";
import { formatarData } from "@/lib/utils";

export default function Diario() {
  const lider = useLider();
  const carta = lider.diario.find((e) => e.tipo === "carta");
  const entradas = lider.diario.filter((e) => e.tipo !== "carta");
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
      {entradas.length === 0 ? (
        <p className="text-texto-suave">
          O que você escrever nos exercícios, nas reflexões e nas missões aparece aqui.
        </p>
      ) : (
        <ul className="space-y-4">
          {entradas.map((e) => (
            <li key={e.id}>
              <Card>
                <p className="text-sm text-texto-suave">
                  {e.moduloId && `Módulo ${modulos.find((m) => m.id === e.moduloId)?.numero} · `}
                  {e.tipo === "missao" ? "Missão" : "Reflexão"} · {formatarData(e.editadaEm)}
                </p>
                {e.pergunta && <p className="mt-1 font-semibold">{e.pergunta}</p>}
                <p className="mt-2 whitespace-pre-line">{e.texto}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <EmBreve fase={3} titulo="Busca e exportação" texto="Buscar no diário, filtrar por módulo e exportar tudo em Markdown ou PDF." />
    </div>
  );
}
