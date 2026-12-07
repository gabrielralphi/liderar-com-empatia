"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, LibraryBig, LifeBuoy, Search, Wrench } from "lucide-react";
import { Card, Rotulo } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Textarea } from "@/components/ui/textarea";
import { biblioteca, modulos } from "@/lib/content";
import type { Tecnica } from "@/lib/content/schema";
import { filtrarTecnicas, sugerirTecnicas } from "@/lib/biblioteca";
import { cn } from "@/lib/utils";

const campo =
  "min-h-11 rounded-md border border-borda-forte bg-superficie px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--foco)";

const numeroModulo = Object.fromEntries(modulos.map((m) => [m.id, m.numero]));

function CardTecnica({ t, destaque = false }: { t: Tecnica; destaque?: boolean }) {
  return (
    <li className="relative flex flex-col rounded-md border border-borda bg-superficie p-5 transition-colors has-[a:hover]:border-borda-forte">
      <p className="text-sm text-texto-suave">
        Módulo {numeroModulo[t.moduloId]} · {t.origem}
      </p>
      <h3 className="mt-1 font-serif text-xl font-semibold">
        <Link href={`/biblioteca/${t.id}`} className="after:absolute after:inset-0">
          {t.nome}
        </Link>
      </h3>
      <Md className="mt-2 text-texto-suave">{t.resumo}</Md>
      {destaque && (
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          {t.roteiro.map((p) => (
            <li key={p}>
              <Md>{p}</Md>
            </li>
          ))}
        </ol>
      )}
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primaria">
        Abrir o card <ArrowRight aria-hidden className="size-4" />
      </span>
    </li>
  );
}

/** "Preciso disso agora": descreva a situação ou escolha uma, e veja 2 ou 3 técnicas com o roteiro. */
function PrecisoAgora({ aberto }: { aberto: boolean }) {
  const [texto, setTexto] = useState("");
  const [situacaoId, setSituacaoId] = useState<string | undefined>();
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const caixaRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!aberto) return;
    caixaRef.current?.scrollIntoView({ block: "start" });
    campoRef.current?.focus();
  }, [aberto]);

  const sugestao = sugerirTecnicas({ situacaoId, texto }, biblioteca.situacoes, biblioteca.tecnicas);
  const procurou = Boolean(situacaoId || texto.trim().length >= 4);

  return (
    <section ref={caixaRef} aria-labelledby="titulo-agora" className={cn("scroll-mt-24 rounded-md border-2 p-5 sm:p-6", aberto ? "border-primaria bg-primaria-suave/40" : "border-borda bg-superficie")}>
      <h2 id="titulo-agora" className="flex items-center gap-2 text-2xl">
        <LifeBuoy aria-hidden className="size-6 text-primaria" />
        Preciso disso agora
      </h2>
      <p className="mt-1 text-texto-suave">Descreva em uma frase o que está acontecendo, ou escolha a situação mais parecida.</p>
      <label htmlFor="agora-texto" className="sr-only">
        O que está acontecendo?
      </label>
      <Textarea
        id="agora-texto"
        ref={campoRef}
        className="mt-4 min-h-20"
        placeholder="Ex.: a Letícia e o Bruno estão discutindo de forma áspera nos PRs"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setSituacaoId(undefined);
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Situações comuns">
        {biblioteca.situacoes.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={situacaoId === s.id}
            onClick={() => setSituacaoId(situacaoId === s.id ? undefined : s.id)}
            className={cn(
              "min-h-10 rounded-full border px-3 text-sm transition-colors duration-150",
              situacaoId === s.id ? "border-primaria bg-primaria text-primaria-contraste" : "border-borda-forte bg-superficie hover:border-primaria",
            )}
          >
            {s.rotulo}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-5">
        {procurou &&
          (sugestao.tecnicas.length > 0 ? (
            <>
              <p className="text-sm text-texto-suave">
                {situacaoId ? "Para essa situação" : `Parece: ${sugestao.situacoes.slice(0, 2).map((s) => s.rotulo.toLowerCase()).join("; ")}`}. Comece por
                {sugestao.tecnicas.length === 1 ? " esta técnica:" : ` estas ${sugestao.tecnicas.length} técnicas:`}
              </p>
              <ul className="mt-3 grid gap-4">
                {sugestao.tecnicas.map((t) => (
                  <CardTecnica key={t.id} t={t} destaque />
                ))}
              </ul>
            </>
          ) : (
            <p className="text-texto-suave">Não encontrei uma técnica para isso. Tente outras palavras, ou escolha uma das situações acima.</p>
          ))}
      </div>
    </section>
  );
}

export function BibliotecaView() {
  const params = useSearchParams();
  const agora = params.get("agora") === "1";
  const [busca, setBusca] = useState("");
  const [moduloId, setModuloId] = useState("");
  const lista = filtrarTecnicas(biblioteca.tecnicas, { busca, moduloId: moduloId || undefined });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl">Biblioteca de Técnicas</h1>
        <p className="mt-2 text-texto-suave">
          {biblioteca.tecnicas.length} técnicas, cada uma com quando usar, quando evitar e um roteiro para a hora H.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/kit" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-borda-forte bg-superficie px-4 font-medium hover:bg-superficie-2">
            <Wrench aria-hidden className="size-4 text-primaria" /> Kit do líder
          </Link>
          <Link href="/para-ir-alem" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-borda-forte bg-superficie px-4 font-medium hover:bg-superficie-2">
            <LibraryBig aria-hidden className="size-4 text-primaria" /> Para ir além
          </Link>
        </div>
      </div>

      <PrecisoAgora key={String(agora)} aberto={agora} />

      <section aria-labelledby="titulo-todas" className="space-y-4">
        <h2 id="titulo-todas" className="text-2xl">
          Todas as técnicas
        </h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]" role="search">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texto-suave" />
            <label htmlFor="busca-biblioteca" className="sr-only">
              Buscar técnica
            </label>
            <input
              id="busca-biblioteca"
              type="search"
              placeholder="Buscar por nome ou autor"
              className={`${campo} w-full pl-9`}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <label className="sr-only" htmlFor="filtro-modulo-bib">
            Filtrar por módulo
          </label>
          <select id="filtro-modulo-bib" className={campo} value={moduloId} onChange={(e) => setModuloId(e.target.value)}>
            <option value="">Todos os módulos</option>
            {modulos.map((m) => (
              <option key={m.id} value={m.id}>
                Módulo {m.numero}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-texto-suave" role="status">
          {lista.length === biblioteca.tecnicas.length ? `${lista.length} técnicas` : `${lista.length} de ${biblioteca.tecnicas.length} técnicas`}
        </p>
        {lista.length === 0 ? (
          <Card>
            <Rotulo>Nada encontrado</Rotulo>
            <p className="mt-2 text-texto-suave">Tente outra palavra, ou use o Preciso disso agora acima.</p>
          </Card>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {lista.map((t) => (
              <CardTecnica key={t.id} t={t} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
