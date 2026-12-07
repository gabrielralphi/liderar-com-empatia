import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Check, MessageSquareQuote, X } from "lucide-react";
import { Card, Rotulo } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { biblioteca, licaoPorId, modulos, tecnicaPorId } from "@/lib/content";

export function generateStaticParams() {
  return biblioteca.tecnicas.map((t) => ({ tecnica: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ tecnica: string }> }): Promise<Metadata> {
  const { tecnica } = await params;
  return { title: tecnicaPorId[tecnica]?.nome ?? "Técnica" };
}

export default async function PaginaTecnica({ params }: { params: Promise<{ tecnica: string }> }) {
  const { tecnica } = await params;
  const t = tecnicaPorId[tecnica];
  if (!t) notFound();
  const modulo = modulos.find((m) => m.id === t.moduloId)!;
  const licao = licaoPorId(t.licaoId)!.licao;
  const situacoes = biblioteca.situacoes.filter((s) => t.situacoes.includes(s.id));
  const vizinhas = biblioteca.tecnicas.filter((x) => x.id !== t.id && x.situacoes.some((s) => t.situacoes.includes(s))).slice(0, 4);

  return (
    <article className="space-y-6">
      <Link href="/biblioteca" className="inline-flex min-h-11 items-center gap-2 text-texto-suave hover:text-texto">
        <ArrowLeft aria-hidden className="size-4" /> Biblioteca
      </Link>
      <header>
        <p className="text-sm font-medium text-primaria">{t.origem}</p>
        <h1 className="mt-1 text-3xl">{t.nome}</h1>
        <Md className="mt-3 text-lg text-texto-suave">{t.resumo}</Md>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <Rotulo className="flex items-center gap-2 text-apoio">
            <Check aria-hidden className="size-4" /> Quando usar
          </Rotulo>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {t.quandoUsar.map((x) => (
              <li key={x}>
                <Md>{x}</Md>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <Rotulo className="flex items-center gap-2 text-atencao">
            <X aria-hidden className="size-4" /> Quando evitar
          </Rotulo>
          {t.quandoEvitar.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {t.quandoEvitar.map((x) => (
                <li key={x}>
                  <Md>{x}</Md>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-texto-suave">Quase nunca. Ela cabe na maior parte das situações em que o líder precisa dela.</p>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="text-xl">Roteiro</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {t.roteiro.map((p) => (
            <li key={p}>
              <Md>{p}</Md>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="bg-superficie-2">
        <Rotulo className="flex items-center gap-2">
          <MessageSquareQuote aria-hidden className="size-4" /> Na prática
        </Rotulo>
        <Md className="mt-2 font-serif text-lg">{t.exemplo}</Md>
      </Card>

      <Card>
        <Rotulo className="flex items-center gap-2">
          <BookOpen aria-hidden className="size-4" /> Onde aprender
        </Rotulo>
        <p className="mt-2">
          <Link href={`/trilha/${modulo.id}/${licao.id}`} className="font-medium text-primaria underline underline-offset-4">
            Lição {licao.numero}: {licao.titulo}
          </Link>
          <span className="text-texto-suave">
            {" "}
            · Módulo {modulo.numero}, {modulo.titulo}
          </span>
        </p>
        {situacoes.length > 0 && (
          <p className="mt-3 text-sm text-texto-suave">Ajuda quando: {situacoes.map((s) => s.rotulo.toLowerCase()).join("; ")}.</p>
        )}
      </Card>

      {vizinhas.length > 0 && (
        <section aria-labelledby="titulo-vizinhas">
          <h2 id="titulo-vizinhas" className="text-xl">
            Combina com
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {vizinhas.map((v) => (
              <li key={v.id}>
                <Link href={`/biblioteca/${v.id}`} className="inline-flex min-h-10 items-center rounded-full border border-borda-forte bg-superficie px-3 text-sm hover:border-primaria">
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
