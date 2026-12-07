import { diaLocal } from "./utils";

/**
 * Dias seguidos de uso até hoje (ou até ontem, se hoje ainda não teve uso).
 * Sábado e domingo sem uso não quebram a sequência: o curso é para dias de trabalho.
 */
export function sequenciaAtual(diasAtivos: string[], hoje: Date = new Date()): number {
  const ativos = new Set(diasAtivos);
  const d = new Date(hoje);
  if (!ativos.has(diaLocal(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const dia = diaLocal(d);
    const fimDeSemana = d.getDay() === 0 || d.getDay() === 6;
    if (ativos.has(dia)) n++;
    else if (!fimDeSemana) break;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** A maior sequência já feita, com a mesma regra: fim de semana sem uso não quebra. */
export function melhorSequencia(diasAtivos: string[]): number {
  if (!diasAtivos.length) return 0;
  const ordenados = [...new Set(diasAtivos)].sort();
  let melhor = 1;
  let atual = 1;
  for (let i = 1; i < ordenados.length; i++) {
    const d = new Date(`${ordenados[i - 1]}T12:00:00`);
    d.setDate(d.getDate() + 1);
    // Pula sábado e domingo sem uso entre os dois dias.
    while ((d.getDay() === 0 || d.getDay() === 6) && diaLocal(d) !== ordenados[i]) d.setDate(d.getDate() + 1);
    atual = diaLocal(d) === ordenados[i] ? atual + 1 : 1;
    melhor = Math.max(melhor, atual);
  }
  return melhor;
}
