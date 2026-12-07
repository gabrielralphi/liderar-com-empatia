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
