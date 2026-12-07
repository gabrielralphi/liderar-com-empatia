import type { Situacao, Tecnica } from "./content/schema";
import { normalizar } from "./diario";

function contem(texto: string, termo: string): boolean {
  let n = normalizar(termo);
  // Palavras longas terminadas em "o" ou "a" valem nos dois gêneros: "irritado" também acha "irritada".
  if (n.length > 5 && /[a-z][oa]$/.test(n)) n = n.slice(0, -1);
  const t = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Termos curtos ("ia", "1:1") só valem como palavra inteira; os longos aceitam variações no fim.
  const fim = t.length <= 3 ? "(?![a-z0-9])" : "";
  return new RegExp(`(^|[^a-z0-9])${t}${fim}`).test(texto);
}

/** Situações descritas no texto, da mais para a menos provável. */
export function situacoesNoTexto(texto: string, situacoes: Situacao[]): Situacao[] {
  const alvo = normalizar(texto);
  if (!alvo.trim()) return [];
  return situacoes
    .map((s, i) => ({ s, i, pontos: s.palavras.filter((p) => contem(alvo, p)).length }))
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.i - b.i)
    .map((x) => x.s);
}

export type Sugestao = { situacoes: Situacao[]; tecnicas: Tecnica[] };

/**
 * "Preciso disso agora": a partir de uma situação escolhida ou de um texto livre,
 * sugere até `limite` técnicas: primeiro as priorizadas de cada situação, com mais peso para a mais provável.
 * Citar a técnica pelo nome a coloca no topo.
 */
export function sugerirTecnicas(
  entrada: { situacaoId?: string; texto?: string },
  situacoes: Situacao[],
  tecnicas: Tecnica[],
  limite = 3,
): Sugestao {
  const escolhida = entrada.situacaoId ? situacoes.find((s) => s.id === entrada.situacaoId) : undefined;
  const achadas = escolhida ? [escolhida] : situacoesNoTexto(entrada.texto ?? "", situacoes);
  const alvo = normalizar(entrada.texto ?? "");
  const ranqueadas = tecnicas
    .map((t, i) => {
      let pontos = 0;
      achadas.forEach((s, ordem) => {
        const peso = achadas.length - ordem; // a situação mais provável pesa mais
        const rank = s.prioridade.indexOf(t.id);
        if (rank >= 0) pontos += peso * (5 - rank);
        else if (t.situacoes.includes(s.id)) pontos += peso;
      });
      if (!escolhida && alvo && contem(alvo, t.nome.split(/[(:]/)[0].trim())) pontos += 100;
      return { t, i, pontos };
    })
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.i - b.i);
  return { situacoes: achadas, tecnicas: ranqueadas.slice(0, limite).map((x) => x.t) };
}

/** Busca na Biblioteca por nome, resumo e origem, com filtro opcional por módulo. */
export function filtrarTecnicas(tecnicas: Tecnica[], f: { busca?: string; moduloId?: string }): Tecnica[] {
  const termos = normalizar(f.busca ?? "").split(/\s+/).filter(Boolean);
  return tecnicas.filter((t) => {
    if (f.moduloId && t.moduloId !== f.moduloId) return false;
    const alvo = normalizar(`${t.nome} ${t.resumo} ${t.origem}`);
    return termos.every((x) => alvo.includes(x));
  });
}
