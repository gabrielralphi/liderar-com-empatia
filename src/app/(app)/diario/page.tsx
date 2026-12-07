"use client";
import { useState } from "react";
import { Download, Lock, MailOpen, Pencil, Plus, Printer, Search } from "lucide-react";
import Link from "next/link";
import { cartaAberta } from "@/lib/encerramento";
import { moduloFinalLiberado } from "@/lib/progresso";
import { useLider } from "@/components/app/lider-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Md } from "@/components/ui/md";
import { Textarea } from "@/components/ui/textarea";
import { conteudos, modulos } from "@/lib/content";
import { diarioEmMarkdown, filtrarDiario, rotuloTipo } from "@/lib/diario";
import { dataReaberturaCarta } from "@/lib/onboarding";
import type { EntradaDiario, TipoEntrada } from "@/lib/storage/types";
import { formatarData } from "@/lib/utils";

const campo =
  "min-h-11 rounded-md border border-borda-forte bg-superficie px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--foco)";

function baixar(nome: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

function EditorEntrada({ inicial, onSalvar, onCancelar }: { inicial: string; onSalvar: (t: string) => void; onCancelar: () => void }) {
  const [texto, setTexto] = useState(inicial);
  return (
    <form
      className="mt-2 space-y-2"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (texto.trim()) onSalvar(texto.trim());
      }}
    >
      <label className="sr-only" htmlFor="editar-entrada">Texto</label>
      <Textarea id="editar-entrada" className="min-h-28" value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus />
      <div className="flex gap-2">
        <Button type="submit" tamanho="pequeno" disabled={!texto.trim()}>Salvar</Button>
        <Button type="button" tamanho="pequeno" variant="fantasma" onClick={onCancelar}>Cancelar</Button>
      </div>
    </form>
  );
}

export default function Diario() {
  const lider = useLider();
  const [busca, setBusca] = useState("");
  const [moduloId, setModuloId] = useState("");
  const [tipo, setTipo] = useState<TipoEntrada | "">("");
  const [editando, setEditando] = useState<string | null>(null);
  const [novaNota, setNovaNota] = useState(false);

  const carta = lider.diario.find((e) => e.tipo === "carta");
  const aberta = cartaAberta(lider.perfil, moduloFinalLiberado(conteudos, lider.progresso, lider.missoes));
  const todas = filtrarDiario(lider.diario, {});
  const entradas = filtrarDiario(lider.diario, { busca, moduloId: moduloId || undefined, tipo: tipo || undefined });
  const reabre = dataReaberturaCarta(lider.perfil!.iniciadoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  const modulosComEntrada = modulos.filter((m) => todas.some((e) => e.moduloId === m.id));
  const tiposComEntrada = (Object.keys(rotuloTipo) as TipoEntrada[]).filter((t) => todas.some((e) => e.tipo === t));
  const filtrando = !!(busca || moduloId || tipo);

  const salvarTexto = (e: EntradaDiario, texto: string) => {
    void lider.salvarEntrada({ ...e, texto, editadaEm: new Date().toISOString() });
    setEditando(null);
  };
  const criarNota = (texto: string) => {
    const agora = new Date().toISOString();
    void lider.salvarEntrada({ id: `livre:${agora}`, tipo: "livre", texto, criadaEm: agora, editadaEm: agora });
    setNovaNota(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl">Diário</h1>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="secundaria" tamanho="pequeno" onClick={() => setNovaNota(true)}>
            <Plus aria-hidden /> Nova nota
          </Button>
          <Button
            variant="secundaria"
            tamanho="pequeno"
            disabled={todas.length === 0}
            onClick={() => baixar("diario-de-lideranca.md", diarioEmMarkdown(todas, modulos, new Date()))}
          >
            <Download aria-hidden /> Markdown
          </Button>
          <Button variant="secundaria" tamanho="pequeno" disabled={todas.length === 0} onClick={() => window.print()}>
            <Printer aria-hidden /> PDF
          </Button>
        </div>
      </div>

      {carta &&
        (aberta ? (
          <Card className="print:hidden">
            <p className="flex items-center gap-2 font-semibold">
              <MailOpen aria-hidden className="size-4 text-apoio" />
              Carta do primeiro dia
            </p>
            <p className="mt-1 text-texto-suave">Escrita em {formatarData(carta.criadaEm)}. Já pode ser relida.</p>
            <Link href="/encerramento/carta" className="mt-2 inline-block font-medium text-primaria underline underline-offset-4">
              Reler a carta
            </Link>
          </Card>
        ) : (
          <Card className="print:hidden">
            <p className="flex items-center gap-2 font-semibold">
              <Lock aria-hidden className="size-4 text-apoio" />
              Carta para daqui a 90 dias
            </p>
            <p className="mt-1 text-texto-suave">
              Escrita em {formatarData(carta.criadaEm)}. Fica fechada até {reabre}, ou até você chegar ao encerramento do curso.
            </p>
          </Card>
        ))}

      {novaNota && (
        <Card className="print:hidden">
          <p className="font-semibold">Nova nota</p>
          <EditorEntrada inicial="" onSalvar={criarNota} onCancelar={() => setNovaNota(false)} />
        </Card>
      )}

      {todas.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] print:hidden" role="search">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texto-suave" />
            <label htmlFor="busca-diario" className="sr-only">Buscar no diário</label>
            <input
              id="busca-diario"
              type="search"
              placeholder="Buscar no diário"
              className={`${campo} w-full pl-9`}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <label className="sr-only" htmlFor="filtro-modulo">Filtrar por módulo</label>
          <select id="filtro-modulo" className={campo} value={moduloId} onChange={(e) => setModuloId(e.target.value)}>
            <option value="">Todos os módulos</option>
            {modulosComEntrada.map((m) => (
              <option key={m.id} value={m.id}>Módulo {m.numero}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="filtro-tipo">Filtrar por tipo</label>
          <select id="filtro-tipo" className={campo} value={tipo} onChange={(e) => setTipo(e.target.value as TipoEntrada | "")}>
            <option value="">Todos os tipos</option>
            {tiposComEntrada.map((t) => (
              <option key={t} value={t}>{rotuloTipo[t]}</option>
            ))}
          </select>
        </div>
      )}

      {todas.length === 0 ? (
        <p className="text-texto-suave">
          O que você escrever nos exercícios, nas reflexões e nas missões aparece aqui. Você também pode criar notas livres.
        </p>
      ) : (
        <>
          <p className="text-sm text-texto-suave print:hidden" role="status">
            {filtrando ? `${entradas.length} de ${todas.length} entradas` : `${todas.length} entradas`}
          </p>
          {entradas.length === 0 ? (
            <p className="text-texto-suave">Nenhuma entrada encontrada. Tente outra palavra ou limpe os filtros.</p>
          ) : (
            <ul className="space-y-4">
              {entradas.map((e) => {
                const m = modulos.find((x) => x.id === e.moduloId);
                return (
                  <li key={e.id} className="break-inside-avoid">
                    <Card>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-texto-suave">
                          {m && `Módulo ${m.numero} · `}
                          {rotuloTipo[e.tipo]} · {formatarData(e.editadaEm)}
                        </p>
                        {editando !== e.id && e.tipo === "plano-30-60-90" && (
                          <Button asChild variant="fantasma" tamanho="pequeno" className="-mt-2 -mr-2 print:hidden">
                            <Link href="/encerramento/plano">
                              <Pencil aria-hidden />
                              <span className="sr-only">Editar o plano</span>
                            </Link>
                          </Button>
                        )}
                        {editando !== e.id && e.tipo !== "plano-30-60-90" && (
                          <Button variant="fantasma" tamanho="pequeno" className="-mt-2 -mr-2 print:hidden" onClick={() => setEditando(e.id)}>
                            <Pencil aria-hidden />
                            <span className="sr-only">Editar entrada</span>
                          </Button>
                        )}
                      </div>
                      {e.pergunta && <p className="mt-1 font-semibold">{e.pergunta}</p>}
                      {editando === e.id ? (
                        <EditorEntrada inicial={e.texto} onSalvar={(t) => salvarTexto(e, t)} onCancelar={() => setEditando(null)} />
                      ) : (
                        e.tipo === "plano-30-60-90" ? (
                          <Md className="mt-2 [&_h1]:font-serif [&_h1]:text-xl [&_h2]:mt-4 [&_h2]:font-semibold">{e.texto}</Md>
                        ) : (
                          <p className="mt-2 whitespace-pre-line">{e.texto}</p>
                        )
                      )}
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
