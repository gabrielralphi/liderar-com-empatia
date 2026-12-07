import { notFound } from "next/navigation";
import { PlayerLicao } from "@/components/licao/player";
import { TravaFinal } from "@/components/app/trava-final";
import { cenarios, conteudos, estruturaDosModulos, licaoPorId } from "@/lib/content";

export function generateStaticParams() {
  return Object.values(conteudos).flatMap((c) => c.licoes.map((l) => ({ modulo: c.moduloId, licao: l.id })));
}

export default async function Pagina({ params }: { params: Promise<{ modulo: string; licao: string }> }) {
  const { modulo, licao } = await params;
  const achado = licaoPorId(licao);
  if (!achado || achado.conteudo.moduloId !== modulo) notFound();
  const { conteudo, licao: l, indice } = achado;
  const seguinte = conteudo.licoes[indice + 1];
  const cenarioId = l.telas.find((t) => t.tipo === "cenario")?.cenarioId;
  return (
    <TravaFinal moduloId={modulo} estrutura={estruturaDosModulos()}>
      <PlayerLicao
        key={licao}
        licao={l}
        moduloId={modulo}
        proxima={seguinte ? { id: seguinte.id, numero: seguinte.numero, titulo: seguinte.titulo, etapa: seguinte.etapa } : null}
        cenario={cenarioId ? cenarios[cenarioId] : undefined}
      />
    </TravaFinal>
  );
}
