import type { Metadata } from "next";
import { EmBreve } from "@/components/app/em-breve";

export const metadata: Metadata = { title: "Biblioteca" };

export default function Biblioteca() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Biblioteca de Técnicas</h1>
      <EmBreve
        fase={3}
        titulo="Um card por técnica, para consultar na hora"
        texto="Radical Candor, SBI, GROW, Conversas Cruciais, níveis de delegação e mais: resumo em 3 linhas, quando usar, quando evitar e um roteiro. O botão Preciso disso agora vai sugerir as 2 ou 3 técnicas certas para a situação que você descrever."
      />
    </div>
  );
}
