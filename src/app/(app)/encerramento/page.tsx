"use client";
import Link from "next/link";
import { Award, CircleCheck, CircleDashed } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { conteudos, simuladoFinal } from "@/lib/content";
import { certificadoLiberado, etapasEncerramento } from "@/lib/encerramento";
import { cn } from "@/lib/utils";

export default function Encerramento() {
  const lider = useLider();
  const etapas = etapasEncerramento(lider, conteudos, simuladoFinal.questoes);
  const liberado = certificadoLiberado(lider, conteudos, simuladoFinal.questoes);
  const faltam = etapas.filter((e) => e.obrigatoria && !e.feita);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primaria">Módulo 12</p>
        <h1 className="mt-1 text-3xl">Encerramento</h1>
        <p className="mt-2 text-lg text-texto-suave">
          Você chegou ao fim dos 11 módulos. Agora é olhar para trás, medir o que mudou e decidir o que vem nos próximos 90 dias.
        </p>
      </div>

      <ol className="space-y-3">
        {etapas.map((e, i) => {
          const Icone = e.feita ? CircleCheck : CircleDashed;
          return (
            <li key={e.id}>
              <Link
                href={e.href}
                className="flex min-h-16 items-center gap-4 rounded-md border border-borda bg-superficie p-4 transition-colors hover:border-borda-forte"
              >
                <Icone aria-hidden className={cn("size-6 shrink-0", e.feita ? "text-apoio" : "text-texto-suave")} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-texto-suave">
                    Etapa {i + 1}
                    {!e.obrigatoria && " · opcional"}
                  </span>
                  <span className="block font-semibold">{e.titulo}</span>
                  <span className="block text-sm text-texto-suave">{e.descricao}</span>
                </span>
                <span className="sr-only">{e.feita ? "Feita" : "Por fazer"}</span>
              </Link>
            </li>
          );
        })}
      </ol>

      <Card className={cn(liberado && "border-2 border-apoio")}>
        <p className="flex items-center gap-2 font-serif text-xl font-semibold">
          <Award aria-hidden className={cn("size-6", liberado ? "text-apoio" : "text-texto-suave")} />
          Certificado de conclusão
        </p>
        {liberado ? (
          <>
            <p className="mt-2 text-texto-suave">Tudo pronto. O seu certificado está esperando por você.</p>
            <Button asChild className="mt-4">
              <Link href="/encerramento/certificado">Ver o certificado</Link>
            </Button>
          </>
        ) : (
          <p className="mt-2 text-texto-suave">
            Abre quando você concluir: {faltam.map((f) => f.titulo.toLowerCase()).join(", ")}.
          </p>
        )}
      </Card>
    </div>
  );
}
