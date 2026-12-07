import type { ConteudoModulo, Licao } from "./content/schema";
import type { ProgressoLicao, StatusMissao } from "./storage/types";

export type StatusLicao = "nao-iniciada" | "em-andamento" | "concluida";

export function statusLicao(licaoId: string, progresso: ProgressoLicao[], missoes: StatusMissao[], etapa?: Licao["etapa"]): StatusLicao {
  if (etapa === "missao") {
    const m = missoes.find((x) => x.missaoId === licaoId);
    if (m?.status === "feita") return "concluida";
    return m ? "em-andamento" : "nao-iniciada";
  }
  const p = progresso.find((x) => x.licaoId === licaoId);
  if (!p) return "nao-iniciada";
  return p.concluidaEm ? "concluida" : "em-andamento";
}

/** Fração concluída do módulo (0 a 1), contando cada lição, simulado, quiz, reflexão e missão. */
export function progressoModulo(c: ConteudoModulo, progresso: ProgressoLicao[], missoes: StatusMissao[]): number {
  const feitas = c.licoes.filter((l) => statusLicao(l.id, progresso, missoes, l.etapa) === "concluida").length;
  return feitas / c.licoes.length;
}

/** Próxima lição a fazer: a primeira em andamento, senão a primeira não iniciada. */
export function proximaLicao(c: ConteudoModulo, progresso: ProgressoLicao[], missoes: StatusMissao[]): Licao | null {
  const st = c.licoes.map((l) => ({ l, s: statusLicao(l.id, progresso, missoes, l.etapa) }));
  return st.find((x) => x.s === "em-andamento" && x.l.etapa !== "missao")?.l ?? st.find((x) => x.s === "nao-iniciada")?.l ?? st.find((x) => x.s !== "concluida")?.l ?? null;
}

/** Ids dos módulos com todas as etapas concluídas. */
export function modulosConcluidos(conteudos: Record<string, ConteudoModulo>, progresso: ProgressoLicao[], missoes: StatusMissao[]): string[] {
  return Object.values(conteudos)
    .filter((c) => progressoModulo(c, progresso, missoes) === 1)
    .map((c) => c.moduloId);
}

export const MODULO_FINAL = "m12";
export const MODULOS_PARA_RADAR_DO_MEIO = 6;

/** O Módulo 12 abre quando todos os outros estão concluídos. */
export function moduloFinalLiberado(conteudos: Record<string, ConteudoModulo>, progresso: ProgressoLicao[], missoes: StatusMissao[]): boolean {
  const feitos = new Set(modulosConcluidos(conteudos, progresso, missoes));
  return Object.keys(conteudos).every((id) => id === MODULO_FINAL || feitos.has(id));
}
