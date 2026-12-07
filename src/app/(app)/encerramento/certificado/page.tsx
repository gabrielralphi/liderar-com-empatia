"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import { useLider } from "@/components/app/lider-provider";
import { VoltarEncerramento } from "@/components/app/voltar-encerramento";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { competencias, conteudos, modulos, simuladoFinal } from "@/lib/content";
import { cargaHoraria, certificadoLiberado, etapasEncerramento } from "@/lib/encerramento";
import { formatarData } from "@/lib/utils";

const campo =
  "min-h-11 w-full rounded-md border border-borda-forte bg-superficie px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--foco)";

export default function Certificado() {
  const lider = useLider();
  const liberado = certificadoLiberado(lider, conteudos, simuladoFinal.questoes);
  const faltam = etapasEncerramento(lider, conteudos, simuladoFinal.questoes).filter((e) => e.obrigatoria && !e.feita);
  const [nome, setNome] = useState(lider.perfil?.nomeCertificado ?? "");
  const nomeSalvo = lider.perfil?.nomeCertificado?.trim();
  const { atualizarPerfil } = lider;
  const concluidoEm = lider.perfil?.cursoConcluidoEm;

  // A data do certificado é a do primeiro momento em que ele foi liberado, e não muda depois.
  useEffect(() => {
    if (liberado && !concluidoEm) atualizarPerfil({ cursoConcluidoEm: new Date().toISOString() });
  }, [liberado, concluidoEm, atualizarPerfil]);

  if (!liberado)
    return (
      <div className="space-y-6">
        <VoltarEncerramento />
        <h1 className="text-3xl">Certificado</h1>
        <Card>
          <p>O certificado abre quando você concluir:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {faltam.map((f) => (
              <li key={f.id}>
                <Link href={f.href} className="text-primaria underline underline-offset-4">
                  {f.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    );

  const minutos = modulos.reduce((s, m) => s + m.duracaoMin, 0);

  return (
    <div className="space-y-6 print:space-y-0">
      <style>{"@page { size: A4 landscape; margin: 10mm; }"}</style>
      <VoltarEncerramento />
      <div className="print:hidden">
        <h1 className="text-3xl">Seu certificado</h1>
        <p className="mt-2 text-texto-suave">Confira como o seu nome deve aparecer. Depois, imprima ou salve em PDF.</p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 print:hidden"
        onSubmit={(e) => {
          e.preventDefault();
          if (nome.trim()) atualizarPerfil({ nomeCertificado: nome.trim() });
        }}
      >
        <div className="min-w-60 flex-1">
          <label htmlFor="nome-certificado" className="block font-medium">
            Nome no certificado
          </label>
          <input id="nome-certificado" className={`${campo} mt-1`} value={nome} autoComplete="name" onChange={(e) => setNome(e.target.value)} />
        </div>
        <Button type="submit" variant="secundaria" disabled={!nome.trim() || nome.trim() === nomeSalvo}>
          {nomeSalvo ? "Atualizar o nome" : "Usar este nome"}
        </Button>
      </form>

      {nomeSalvo ? (
        <>
          <article
            aria-label="Certificado de conclusão"
            className="relative mx-auto flex min-h-[28rem] w-full sm:aspect-[1.414] sm:min-h-0 flex-col items-center justify-center overflow-hidden rounded-lg border border-borda bg-superficie px-8 py-12 text-center sm:px-14 sm:py-8 shadow-sm print:mt-0 print:aspect-auto print:h-[180mm] print:break-inside-avoid print:rounded-none print:border-0 print:shadow-none"
          >
            <div aria-hidden className="pointer-events-none absolute inset-3 rounded-md border-2 border-primaria/25 sm:inset-5" />
            <p className="text-xs font-semibold tracking-[0.25em] text-primaria uppercase sm:text-sm">Certificado de conclusão</p>
            <p className="mt-4 text-sm text-texto-suave sm:mt-8 sm:text-base">Este certificado registra que</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-balance sm:text-5xl">{nomeSalvo}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-pretty sm:mt-5 sm:text-base">
              concluiu o curso <strong className="font-semibold">Liderar com Empatia</strong>, um percurso de 12 módulos para quem lidera
              times de tecnologia, com carga horária de cerca de {cargaHoraria(minutos)}.
            </p>
            <p className="mt-3 hidden max-w-xl text-xs text-texto-suave sm:block sm:text-sm">
              {competencias.map((c) => c.nome).join(" · ")}
            </p>
            <p className="mt-4 text-sm font-medium sm:mt-8">Concluído em {formatarData(concluidoEm ?? new Date().toISOString())}</p>
          </article>
          <div className="flex flex-wrap gap-3 print:hidden">
            <Button onClick={() => window.print()}>
              <Printer aria-hidden /> Imprimir ou salvar em PDF
            </Button>
            <Button asChild variant="secundaria">
              <Link href="/encerramento">Voltar ao encerramento</Link>
            </Button>
          </div>
        </>
      ) : (
        <Card className="print:hidden">
          <p className="text-texto-suave">Escreva o nome que deve aparecer no certificado.</p>
        </Card>
      )}
    </div>
  );
}
