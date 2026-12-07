"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, X } from "lucide-react";
import { novoId, useLider } from "@/components/app/lider-provider";
import { CenarioPlayer } from "@/components/cenario/player";
import { Button } from "@/components/ui/button";
import { Progresso } from "@/components/ui/progress";
import type { Cenario, Licao, Tela } from "@/lib/content/schema";
import type { Caminho } from "@/lib/cenario";
import type { ProgressoLicao } from "@/lib/storage";
import { Missao } from "./missao";
import * as T from "./telas";

type Estado = Record<number, unknown>;

/** Uma tela só libera o "Continuar" quando a interação dela foi feita. */
function telaPronta(tela: Tela, e: unknown): boolean {
  const v = e as Record<string, unknown> | undefined;
  switch (tela.tipo) {
    case "enquete":
      return v?.escolha !== undefined;
    case "classificacao":
      return Object.keys((v?.respostas as object) ?? {}).length === tela.itens.length;
    case "quiz":
      return Object.keys((v?.respostas as object) ?? {}).length === tela.questoes.length;
    case "escrita":
      return ((v?.valores as Record<string, string>)?.[tela.campos[0].id] ?? "").trim().length > 0;
    case "reescrita":
      return v?.revelado === true;
    case "reflexao":
      return ((v?.respostas as string[]) ?? []).filter((r) => r.trim()).length >= tela.minimo;
    case "cenario":
      return e === true;
    default:
      return true;
  }
}

type Props = {
  licao: Licao;
  moduloId: string;
  proxima: Pick<Licao, "id" | "numero" | "titulo" | "etapa"> | null;
  /** O cenário ramificado da lição, quando ela tem um. */
  cenario?: Cenario;
};

/**
 * Recebe só a lição aberta (e o cenário dela) da página do servidor,
 * para o navegador não baixar o texto do curso inteiro.
 */
export function PlayerLicao({ licao, moduloId, proxima, cenario }: Props) {
  const lider = useLider();
  const licaoId = licao.id;
  const conteudo = { moduloId };
  const salvo = lider.progresso.find((p) => p.licaoId === licaoId);
  const [tela, setTela] = useState(() => (salvo && !salvo.concluidaEm ? Math.min(salvo.telaAtual, licao.telas.length - 1) : 0));
  const [estado, setEstado] = useState<Estado>(salvo?.estado ?? {});
  const [concluida, setConcluida] = useState(false);
  const topo = useRef<HTMLDivElement>(null);
  const t = licao.telas[tela];

  const [iniciadaEm] = useState(() => salvo?.iniciadaEm ?? new Date().toISOString());
  const base: ProgressoLicao = { licaoId, moduloId: conteudo.moduloId, telaAtual: 0, estado: {}, iniciadaEm };
  const { salvarProgresso, salvarEntrada, salvarResposta, salvarTentativa } = lider;

  // Grava o progresso com um pequeno atraso, para não escrever a cada tecla.
  const pendente = useRef<ReturnType<typeof setTimeout>>(undefined);
  const persistir = (p: Partial<ProgressoLicao>, imediato = false) => {
    clearTimeout(pendente.current);
    const gravar = () => salvarProgresso({ ...base, ...p });
    if (imediato) return gravar();
    pendente.current = setTimeout(gravar, 400);
  };
  useEffect(() => () => clearTimeout(pendente.current), []);

  // Textos escritos vão para o diário, uma entrada por campo ou pergunta.
  const registrarDiario = (id: string, pergunta: string, texto: string) => {
    if (!texto.trim()) return;
    const agora = new Date().toISOString();
    const existente = lider.diario.find((e) => e.id === id);
    salvarEntrada({ id, tipo: "reflexao", moduloId: conteudo.moduloId, pergunta, texto: texto.trim(), criadaEm: existente?.criadaEm ?? agora, editadaEm: agora });
  };

  const alterarEstado = (valor: unknown) => {
    const novo = { ...estado, [tela]: valor };
    setEstado(novo);
    persistir({ telaAtual: tela, estado: novo });
  };

  const salvarTextosDaTela = () => {
    const v = estado[tela] as Record<string, unknown> | undefined;
    if (!v) return;
    if (t.tipo === "escrita")
      for (const c of t.campos) registrarDiario(`${licaoId}:${c.id}`, `${t.titulo} · ${c.rotulo}`, (v.valores as Record<string, string>)?.[c.id] ?? "");
    if (t.tipo === "reescrita") registrarDiario(`${licaoId}:reescrita-${tela}`, `${t.titulo} · ${t.original}`, (v.texto as string) ?? "");
    if (t.tipo === "reflexao") t.perguntas.forEach((p, i) => registrarDiario(`${licaoId}:reflexao-${i}`, p, (v.respostas as string[])?.[i] ?? ""));
  };

  const irPara = async (n: number) => {
    salvarTextosDaTela();
    if (n >= licao.telas.length) {
      await persistir({ telaAtual: licao.telas.length - 1, estado, concluidaEm: new Date().toISOString() }, true);
      setConcluida(true);
    } else {
      setTela(n);
      persistir({ telaAtual: n, estado }, true);
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      topo.current?.focus();
    });
  };

  const concluirCenario = (caminho: Caminho, finalId: string) => {
    if (t.tipo !== "cenario") return;
    salvarTentativa({ id: novoId(), cenarioId: t.cenarioId, caminho, finalId, feitaEm: new Date().toISOString() });
    const novo = { ...estado, [tela]: true };
    setEstado(novo);
    persistir({ telaAtual: tela, estado: novo }, true);
  };

  const voltarModulo = `/trilha/${conteudo.moduloId}`;

  if (licao.etapa === "missao" && t.tipo === "missao") {
    return (
      <div>
        <Link href={voltarModulo} className="mb-6 inline-flex min-h-11 items-center gap-2 text-texto-suave hover:text-texto">
          <ArrowLeft aria-hidden className="size-4" /> Voltar ao módulo
        </Link>
        <Missao tela={t} missaoId={licao.id} moduloId={conteudo.moduloId} />
      </div>
    );
  }

  if (concluida) {
    return (
      <div className="animar-entrada py-6 text-center" ref={topo} tabIndex={-1}>
        <CircleCheck aria-hidden className="mx-auto size-12 text-apoio" />
        <h1 className="mt-4 text-3xl">{licao.etapa === "licao" ? "Lição concluída" : `${licao.numero} concluído`}</h1>
        <p className="mt-2 text-texto-suave">{licao.titulo}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          {proxima && (
            <Button asChild tamanho="grande">
              <Link href={`/trilha/${conteudo.moduloId}/${proxima.id}`}>
                Próxima: {proxima.numero} · {proxima.titulo} <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
          <Button asChild variant="fantasma">
            <Link href={voltarModulo}>Voltar ao módulo</Link>
          </Button>
        </div>
      </div>
    );
  }

  const pronta = telaPronta(t, estado[tela]);
  const ultima = tela === licao.telas.length - 1;

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Link href={voltarModulo} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-superficie-2">
          <X aria-hidden className="size-5" />
          <span className="sr-only">Sair da lição e voltar ao módulo</span>
        </Link>
        <Progresso valor={((tela + 1) / licao.telas.length) * 100} rotulo={`Tela ${tela + 1} de ${licao.telas.length}`} />
        <p className="shrink-0 text-sm text-texto-suave">
          {tela + 1}/{licao.telas.length}
        </p>
      </div>
      <p className="text-sm text-texto-suave">
        {licao.numero} · {licao.titulo}
      </p>
      <div key={tela} ref={topo} tabIndex={-1} className="animar-entrada mt-4 outline-none">
        {t.tipo === "texto" && <T.TelaTexto tela={t} estado={undefined} onEstado={() => {}} />}
        {t.tipo === "enquete" && <T.TelaEnquete tela={t} estado={estado[tela] as never} onEstado={alterarEstado} />}
        {t.tipo === "bom-ruim" && <T.TelaBomRuim tela={t} estado={undefined} onEstado={() => {}} />}
        {t.tipo === "classificacao" && <T.TelaClassificacao tela={t} estado={estado[tela] as never} onEstado={alterarEstado} />}
        {t.tipo === "quiz" && (
          <T.TelaQuiz
            tela={t}
            estado={estado[tela] as never}
            onEstado={alterarEstado}
            onResposta={(questaoId, alternativa, correta) =>
              salvarResposta({ id: `${licaoId}:${questaoId}`, questaoId, contexto: licaoId, alternativa, correta, respondidaEm: new Date().toISOString() })
            }
          />
        )}
        {t.tipo === "escrita" && <T.TelaEscrita tela={t} estado={estado[tela] as never} onEstado={alterarEstado} />}
        {t.tipo === "reescrita" && <T.TelaReescrita tela={t} estado={estado[tela] as never} onEstado={alterarEstado} />}
        {t.tipo === "acao" && <T.TelaAcao tela={t} estado={undefined} onEstado={() => {}} />}
        {t.tipo === "reflexao" && <T.TelaReflexao tela={t} estado={estado[tela] as never} onEstado={alterarEstado} />}
        {t.tipo === "cenario" && <CenarioPlayer cenario={cenario!} onConcluir={concluirCenario} />}
      </div>
      <div className="mt-10 flex items-center justify-between gap-3 border-t border-borda pt-5">
        <Button variant="fantasma" className="-ml-3" disabled={tela === 0} onClick={() => irPara(tela - 1)}>
          <ArrowLeft aria-hidden /> Voltar
        </Button>
        <Button onClick={() => irPara(tela + 1)} disabled={!pronta}>
          {ultima ? "Concluir" : "Continuar"} <ArrowRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}
