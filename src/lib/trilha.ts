import type { Modulo } from "./content/schema";
import { competenciasOrdenadas, type Notas } from "./diagnostico";

export type EntradaTrilha = { moduloId: string; motivo: string | null };

type Contexto = { maiorDesafio?: string; maiorMedo?: string };

/**
 * Ordem sugerida dos módulos. O Módulo 1 vem sempre primeiro e o 12 sempre por último.
 * Os do meio são ordenados pelas competências com nota mais baixa e pelo desafio e medo informados.
 */
export function recomendarTrilha(
  modulos: Modulo[],
  notas: Notas,
  ctx: Contexto,
  nomes: Record<string, string>,
): EntradaTrilha[] {
  const ordem = [...modulos].sort((a, b) => a.numero - b.numero);
  const primeiro = ordem[0];
  const ultimo = ordem.at(-1)!;
  const meio = ordem.slice(1, -1);
  const [maisBaixa, segunda] = competenciasOrdenadas(notas);

  const pontuar = (m: Modulo) => {
    let p = 0;
    for (const c of m.competencias) p += (100 - notas[c]) / m.competencias.length;
    if (m.competencias.includes(maisBaixa)) p += 30;
    if (m.competencias.includes(segunda)) p += 15;
    if (ctx.maiorDesafio && m.desafios.includes(ctx.maiorDesafio)) p += 60;
    if (ctx.maiorMedo && m.medos.includes(ctx.maiorMedo)) p += 20;
    return p;
  };

  const motivo = (m: Modulo): string | null => {
    if (ctx.maiorDesafio && m.desafios.includes(ctx.maiorDesafio)) return "Ligado ao desafio que você apontou.";
    if (m.competencias.includes(maisBaixa)) return `Trabalha ${nomes[maisBaixa]}, sua nota mais baixa no diagnóstico.`;
    if (m.competencias.includes(segunda)) return `Trabalha ${nomes[segunda]}, sua segunda nota mais baixa.`;
    if (ctx.maiorMedo && m.medos.includes(ctx.maiorMedo)) return "Responde ao medo que você contou.";
    return null;
  };

  const meioOrdenado = meio
    .map((m) => ({ m, p: pontuar(m) }))
    .sort((a, b) => b.p - a.p || a.m.numero - b.m.numero)
    .map(({ m }, i) => ({ moduloId: m.id, motivo: i < 3 ? motivo(m) : null }));

  return [
    { moduloId: primeiro.id, motivo: "Todo mundo começa aqui: é a base da virada de chave." },
    ...meioOrdenado,
    { moduloId: ultimo.id, motivo: "Fecha o curso com o seu plano e o seu antes e depois." },
  ];
}
