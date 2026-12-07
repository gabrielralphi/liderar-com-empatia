import { notFound } from "next/navigation";
import { ModuloView } from "@/components/app/modulo-view";
import { modulos } from "@/lib/content";

export function generateStaticParams() {
  return modulos.map((m) => ({ modulo: m.id }));
}

export default async function Pagina({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  if (!modulos.some((m) => m.id === modulo)) notFound();
  return <ModuloView moduloId={modulo} />;
}
