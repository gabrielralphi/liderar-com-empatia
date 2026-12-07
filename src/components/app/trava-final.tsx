"use client";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { conteudos, modulos } from "@/lib/content";
import { MODULO_FINAL, moduloFinalLiberado, modulosConcluidos } from "@/lib/progresso";

/** Mostra o conteúdo do Módulo 12 só depois dos outros 11. Para os demais módulos, não faz nada. */
export function TravaFinal({ moduloId, children }: { moduloId: string; children: React.ReactNode }) {
  const lider = useLider();
  if (moduloId !== MODULO_FINAL || moduloFinalLiberado(conteudos, lider.progresso, lider.missoes)) return <>{children}</>;
  const feitos = new Set(modulosConcluidos(conteudos, lider.progresso, lider.missoes));
  const faltam = modulos.filter((m) => m.id !== MODULO_FINAL && !feitos.has(m.id));
  return (
    <Card>
      <p className="flex items-center gap-2 font-semibold">
        <Lock aria-hidden className="size-5 text-apoio" /> O Módulo 12 e o encerramento abrem depois dos outros 11 módulos
      </p>
      <p className="mt-2 text-texto-suave">
        Ele fecha o curso: o seu plano 30-60-90, o radar final e a carta do primeiro dia. Falta{faltam.length === 1 ? "" : "m"}{" "}
        {faltam.length} {faltam.length === 1 ? "módulo" : "módulos"}:
      </p>
      <ul className="mt-3 space-y-1">
        {faltam.map((m) => (
          <li key={m.id}>
            <Link href={`/trilha/${m.id}`} className="text-primaria underline underline-offset-4">
              Módulo {m.numero} · {m.titulo}
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild variant="secundaria" className="mt-4">
        <Link href="/trilha">Ver a trilha</Link>
      </Button>
    </Card>
  );
}
