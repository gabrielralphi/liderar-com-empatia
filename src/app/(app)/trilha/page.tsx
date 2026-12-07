"use client";
import { useLider } from "@/components/app/lider-provider";
import { ListaTrilha } from "@/components/app/lista-trilha";

export default function Trilha() {
  const lider = useLider();
  return (
    <div>
      <h1 className="text-3xl">Sua trilha</h1>
      <p className="mt-2 text-texto-suave">
        12 módulos na ordem sugerida pelo seu diagnóstico. Cada um abre com uma situação real e termina com uma missão para o
        seu time. As lições chegam a partir da Fase 2.
      </p>
      <ListaTrilha trilha={lider.perfil?.trilha ?? []} className="mt-6" />
    </div>
  );
}
