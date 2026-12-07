import { notFound } from "next/navigation";
import { PlayerLicao } from "@/components/licao/player";
import { TravaFinal } from "@/components/app/trava-final";
import { conteudos, licaoPorId } from "@/lib/content";

export function generateStaticParams() {
  return Object.values(conteudos).flatMap((c) => c.licoes.map((l) => ({ modulo: c.moduloId, licao: l.id })));
}

export default async function Pagina({ params }: { params: Promise<{ modulo: string; licao: string }> }) {
  const { modulo, licao } = await params;
  const achado = licaoPorId(licao);
  if (!achado || achado.conteudo.moduloId !== modulo) notFound();
  return (
    <TravaFinal moduloId={modulo}>
      <PlayerLicao key={licao} licaoId={licao} />
    </TravaFinal>
  );
}
