import type { Cenario, Condicao, DimensaoId, Escolha, NoDecisao, NoFinal } from "./content/schema";

export type Totais = Record<DimensaoId, number>;

export type Caminho = { noId: string; escolhaId: string }[];

export function encontrarEscolha(c: Cenario, noId: string, escolhaId: string): Escolha {
  const no = c.nodes[noId];
  if (!no || no.type !== "decision") throw new Error(`Nó de decisão "${noId}" não existe`);
  const e = no.choices.find((x) => x.id === escolhaId);
  if (!e) throw new Error(`Escolha "${escolhaId}" não existe em "${noId}"`);
  return e;
}

export function escolhasDoCaminho(c: Cenario, caminho: Caminho): Escolha[] {
  return caminho.map((p) => encontrarEscolha(c, p.noId, p.escolhaId));
}

export function somarEfeitos(escolhas: Escolha[]): Totais {
  const t: Totais = { time: 0, resultado: 0, confianca: 0 };
  for (const e of escolhas) for (const [k, v] of Object.entries(e.effects)) t[k as DimensaoId] += v ?? 0;
  return t;
}

function vale(cond: Condicao, escolhas: Escolha[], t: Totais): boolean {
  if ("any" in cond) return cond.any.some((x) => vale(x, escolhas, t));
  if ("all" in cond) return cond.all.every((x) => vale(x, escolhas, t));
  if ("totalAtLeast" in cond) return Object.entries(cond.totalAtLeast).every(([k, v]) => t[k as DimensaoId] >= (v ?? 0));
  if ("totalAtMost" in cond) return Object.entries(cond.totalAtMost).every(([k, v]) => t[k as DimensaoId] <= (v ?? 0));
  if ("lastChoiceTag" in cond) return escolhas.at(-1)?.tags?.includes(cond.lastChoiceTag) ?? false;
  if ("tagCountAtLeast" in cond)
    return escolhas.filter((e) => e.tags?.includes(cond.tagCountAtLeast.tag)).length >= cond.tagCountAtLeast.count;
  return false;
}

/** Estado atual do cenário a partir do caminho já percorrido. */
export function estadoDoCenario(c: Cenario, caminho: Caminho):
  | { tipo: "decisao"; noId: string; no: NoDecisao }
  | { tipo: "final"; noId: string; no: NoFinal; totais: Totais; porque: string } {
  const escolhas = escolhasDoCaminho(c, caminho);
  const ultima = escolhas.at(-1);
  const proximo = caminho.length === 0 ? c.startNodeId : ultima!.next;
  if (proximo !== null) {
    const no = c.nodes[proximo];
    if (no.type !== "decision") throw new Error(`"${proximo}" não é decisão`);
    return { tipo: "decisao", noId: proximo, no };
  }
  const totais = somarEfeitos(escolhas);
  const regra = c.endingRules.find((r) => r.when === "default" || vale(r.when, escolhas, totais))!;
  const no = c.nodes[regra.ending] as NoFinal;
  return { tipo: "final", noId: regra.ending, no, totais, porque: regra.why };
}

/** Total de etapas de decisão do caminho mais longo, para o indicador "etapa X de Y". */
export function totalDeEtapas(c: Cenario): number {
  return Math.max(...Object.values(c.nodes).map((n) => (n.type === "decision" ? n.step : 0)));
}
