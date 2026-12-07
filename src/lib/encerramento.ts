import type { CompetenciaId, ConteudoModulo, QuestaoFinal } from "./content/schema";
import { competenciaIds } from "./content/schema";
import type { EntradaDiario, Perfil, ProgressoLicao, RespostaQuestao, ResultadoDiagnostico, StatusMissao } from "./storage/types";
import { MODULO_FINAL, moduloFinalLiberado, modulosConcluidos } from "./progresso";

export const CONTEXTO_SIMULADO_FINAL = "simulado-final";
export const ID_PLANO = "plano-30-60-90";
export const ID_RELEITURA_CARTA = "carta:releitura";

export type DesempenhoCompetencia = { competencia: CompetenciaId; acertos: number; total: number; nota: number };
export type RelatorioSimulado = {
  respondidas: number;
  total: number;
  acertos: number;
  nota: number; // 0 a 100
  concluido: boolean;
  porCompetencia: DesempenhoCompetencia[];
  /** Notas de 0 a 100 por competência, no formato do radar. */
  notas: Record<CompetenciaId, number>;
  /** As competências com menor nota, da mais fraca para a mais forte, só as abaixo de 75. */
  reforcar: CompetenciaId[];
};

/** Relatório do simulado final por competência, a partir das respostas gravadas. */
export function relatorioSimulado(questoes: QuestaoFinal[], respostas: RespostaQuestao[]): RelatorioSimulado {
  const minhas = new Map(respostas.filter((r) => r.contexto === CONTEXTO_SIMULADO_FINAL).map((r) => [r.questaoId, r]));
  const porCompetencia = competenciaIds.map((c) => {
    const qs = questoes.filter((q) => q.competencia === c);
    const acertos = qs.filter((q) => minhas.get(q.id)?.correta).length;
    return { competencia: c, acertos, total: qs.length, nota: qs.length ? Math.round((acertos / qs.length) * 100) : 0 };
  });
  const respondidas = questoes.filter((q) => minhas.has(q.id)).length;
  const acertos = porCompetencia.reduce((s, c) => s + c.acertos, 0);
  const notas = Object.fromEntries(porCompetencia.map((c) => [c.competencia, c.nota])) as Record<CompetenciaId, number>;
  const reforcar = [...porCompetencia]
    .filter((c) => c.nota < 75)
    .sort((a, b) => a.nota - b.nota || competenciaIds.indexOf(a.competencia) - competenciaIds.indexOf(b.competencia))
    .map((c) => c.competencia);
  return {
    respondidas,
    total: questoes.length,
    acertos,
    nota: questoes.length ? Math.round((acertos / questoes.length) * 100) : 0,
    concluido: respondidas === questoes.length,
    porCompetencia,
    notas,
    reforcar,
  };
}

export type EstadoEncerramento = {
  perfil: Perfil | null;
  diagnosticos: ResultadoDiagnostico[];
  diario: EntradaDiario[];
  progresso: ProgressoLicao[];
  respostas: RespostaQuestao[];
  missoes: StatusMissao[];
};

export type IdEtapa = "modulo-12" | "simulado" | "diagnostico" | "carta" | "plano";
export type Etapa = { id: IdEtapa; titulo: string; descricao: string; href: string; feita: boolean; obrigatoria: boolean };

export function etapasEncerramento(e: EstadoEncerramento, conteudos: Record<string, ConteudoModulo>, questoes: QuestaoFinal[]): Etapa[] {
  const m12 = modulosConcluidos(conteudos, e.progresso, e.missoes).includes(MODULO_FINAL);
  return [
    { id: "modulo-12", titulo: "Concluir o Módulo 12", descricao: "As lições sobre o plano 30-60-90, o simulado do time novo e a missão.", href: `/trilha/${MODULO_FINAL}`, feita: m12, obrigatoria: true },
    { id: "simulado", titulo: "Simulado final", descricao: `${questoes.length} questões dos 12 módulos, com relatório por competência.`, href: "/encerramento/simulado", feita: relatorioSimulado(questoes, e.respostas).concluido, obrigatoria: true },
    { id: "diagnostico", titulo: "Diagnóstico final", descricao: "As mesmas perguntas do primeiro dia, e o seu antes e depois.", href: "/encerramento/diagnostico", feita: e.diagnosticos.some((d) => d.momento === "fim"), obrigatoria: true },
    { id: "carta", titulo: "Reler a carta", descricao: "A carta que você escreveu no primeiro dia, e uma resposta para ela.", href: "/encerramento/carta", feita: e.diario.some((d) => d.id === ID_RELEITURA_CARTA), obrigatoria: false },
    { id: "plano", titulo: "Seu plano 30-60-90", descricao: "Para os próximos 90 dias, no seu time real.", href: "/encerramento/plano", feita: e.diario.some((d) => d.id === ID_PLANO), obrigatoria: true },
  ];
}

/** O encerramento abre junto com o Módulo 12: quando os outros 11 estão concluídos. */
export const encerramentoLiberado = moduloFinalLiberado;

export function certificadoLiberado(e: EstadoEncerramento, conteudos: Record<string, ConteudoModulo>, questoes: QuestaoFinal[]): boolean {
  return etapasEncerramento(e, conteudos, questoes).every((x) => x.feita || !x.obrigatoria);
}

/** A carta pode ser relida 90 dias depois do início, ou antes, quando o encerramento abre. */
export function cartaAberta(perfil: Perfil | null, liberado: boolean, agora: Date = new Date()): boolean {
  if (liberado) return true;
  if (!perfil) return false;
  const d = new Date(perfil.iniciadoEm);
  d.setDate(d.getDate() + 90);
  return agora >= d;
}

/* ---------- Plano 30-60-90 ---------- */
export const camposPlano = [
  { id: "time", rotulo: "O time", grupo: "Contexto", exemplo: "Pagamentos: 6 pessoas, híbrido, 2 juniores. Acabamos de herdar o serviço de conciliação." },
  { id: "expectativa", rotulo: "O que se espera de mim", grupo: "Contexto", exemplo: "Entregas mais previsíveis e menos incidentes no checkout." },
  { id: "incerteza", rotulo: "A maior incerteza hoje", grupo: "Contexto", exemplo: "Se o time tem capacidade para a conciliação sem perder o roadmap." },
  { id: "d30", rotulo: "Objetivos", grupo: "Dias 1 a 30 · Aprender", exemplo: "Listening tour com as 6 pessoas e 4 stakeholders, com as mesmas 5 perguntas." },
  { id: "d30-sinal", rotulo: "Sinal de sucesso", grupo: "Dias 1 a 30 · Aprender", exemplo: "Diagnóstico de uma página publicado no dia 30 e revisado pelo time." },
  { id: "d60", rotulo: "Objetivos", grupo: "Dias 31 a 60 · Contribuir", exemplo: "Vitória rápida: deploy da conciliação de 2 horas para 30 minutos. 1:1s semanais com todos." },
  { id: "d60-sinal", rotulo: "Sinal de sucesso", grupo: "Dias 31 a 60 · Contribuir", exemplo: "Três deploys seguidos em menos de 30 minutos. Nenhuma 1:1 cancelada no mês." },
  { id: "d90", rotulo: "Objetivos", grupo: "Dias 61 a 90 · Liderar", exemplo: "Acordos de trabalho escritos pelo time. OKRs do próximo trimestre." },
  { id: "d90-sinal", rotulo: "Sinal de sucesso", grupo: "Dias 61 a 90 · Liderar", exemplo: "O time apresenta os OKRs ao Paulo, e não eu." },
  { id: "riscos", rotulo: "Riscos, e como vou perceber cedo", grupo: "Cuidados", exemplo: "Voltar a pegar o teclado quando o prazo apertar. Sinal: mais de 2 PRs meus numa sprint." },
  { id: "nao-fazer", rotulo: "O que eu não vou fazer nestes 90 dias", grupo: "Cuidados", exemplo: "Reorganizar o time antes do dia 60." },
] as const;
export type CampoPlano = (typeof camposPlano)[number]["id"];

/** O plano em Markdown, para o diário e para baixar. */
export function planoEmMarkdown(dados: Partial<Record<CampoPlano, string>>, inicio: string, nome?: string): string {
  const linhas = [`# Plano 30-60-90${nome ? ` · ${nome}` : ""}`, "", `Início: ${inicio}`];
  let grupo = "";
  for (const c of camposPlano) {
    const v = dados[c.id]?.trim();
    if (!v) continue;
    if (c.grupo !== grupo) {
      grupo = c.grupo;
      linhas.push("", `## ${grupo}`);
    }
    linhas.push("", `**${c.rotulo}:** ${v}`);
  }
  return linhas.join("\n") + "\n";
}

/** Campos obrigatórios para salvar o plano: um objetivo e um sinal de sucesso em cada fase. */
export function planoCompleto(dados: Partial<Record<CampoPlano, string>>): boolean {
  return (["d30", "d30-sinal", "d60", "d60-sinal", "d90", "d90-sinal"] as const).every((k) => (dados[k] ?? "").trim().length >= 10);
}

/** Carga horária do curso, arredondada para a meia hora mais próxima. */
export function cargaHoraria(minutos: number): string {
  const h = Math.round((minutos / 60) * 2) / 2;
  return `${String(h).replace(".", ",")} horas`;
}

/** Para onde voltar quando uma competência fica abaixo de 75 no simulado final. */
export const reforcoPorCompetencia: Record<CompetenciaId, { modulos: string[]; tecnicas: string[] }> = {
  escuta: { modulos: ["m3", "m4"], tecnicas: ["escuta-em-3-niveis", "perguntas-abertas"] },
  feedback: { modulos: ["m5"], tecnicas: ["sbi", "radical-candor"] },
  delegacao: { modulos: ["m7", "m1"], tecnicas: ["niveis-de-delegacao", "commanders-intent"] },
  conflito: { modulos: ["m8", "m10"], tecnicas: ["conversas-cruciais", "state"] },
  seguranca: { modulos: ["m6", "m11"], tecnicas: ["seguranca-psicologica", "postmortem-sem-culpa"] },
  energia: { modulos: ["m2", "m9"], tecnicas: ["pausa", "burnout-maslach"] },
};
