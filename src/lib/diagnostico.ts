import type { CompetenciaId, PerguntaDiagnostico } from "./content/schema";
import { competenciaIds } from "./content/schema";

export type Respostas = Record<string, number>; // id da pergunta → 1 a 5
export type Notas = Record<CompetenciaId, number>; // 0 a 100

/** Converte as respostas (1 a 5) em notas de 0 a 100 por competência. Perguntas invertidas contam ao contrário. */
export function calcularNotas(perguntas: PerguntaDiagnostico[], respostas: Respostas): Notas {
  const soma = {} as Record<CompetenciaId, { total: number; n: number }>;
  for (const id of competenciaIds) soma[id] = { total: 0, n: 0 };
  for (const p of perguntas) {
    const r = respostas[p.id];
    if (r === undefined) continue;
    if (!Number.isInteger(r) || r < 1 || r > 5) throw new Error(`Resposta inválida para ${p.id}: ${r}`);
    const valor = p.invertida ? 6 - r : r;
    soma[p.competencia].total += valor;
    soma[p.competencia].n += 1;
  }
  const notas = {} as Notas;
  for (const id of competenciaIds) {
    const { total, n } = soma[id];
    notas[id] = n === 0 ? 0 : Math.round(((total / n - 1) / 4) * 100);
  }
  return notas;
}

export function diagnosticoCompleto(perguntas: PerguntaDiagnostico[], respostas: Respostas): boolean {
  return perguntas.every((p) => respostas[p.id] !== undefined);
}

/** As competências da mais baixa para a mais alta; empate pela ordem padrão. */
export function competenciasOrdenadas(notas: Notas): CompetenciaId[] {
  return [...competenciaIds].sort((a, b) => notas[a] - notas[b] || competenciaIds.indexOf(a) - competenciaIds.indexOf(b));
}
