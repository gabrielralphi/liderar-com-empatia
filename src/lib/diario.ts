import type { EntradaDiario, TipoEntrada } from "@/lib/storage/types";

export const rotuloTipo: Record<TipoEntrada, string> = {
  reflexao: "Reflexão",
  missao: "Missão",
  carta: "Carta",
  "plano-30-60-90": "Plano 30-60-90",
  livre: "Nota livre",
};

/** Minúsculas e sem acentos, para "reflexao" achar "Reflexão". */
export function normalizar(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export type FiltroDiario = { busca?: string; moduloId?: string; tipo?: TipoEntrada };

/** Entradas visíveis no diário (a carta fica de fora: ela tem o próprio card), mais recentes primeiro. */
export function filtrarDiario(entradas: EntradaDiario[], f: FiltroDiario): EntradaDiario[] {
  const termos = normalizar(f.busca ?? "").split(/\s+/).filter(Boolean);
  return entradas
    .filter((e) => e.tipo !== "carta")
    .filter((e) => !f.moduloId || e.moduloId === f.moduloId)
    .filter((e) => !f.tipo || e.tipo === f.tipo)
    .filter((e) => {
      if (termos.length === 0) return true;
      const alvo = normalizar(`${e.pergunta ?? ""} ${e.texto}`);
      return termos.every((t) => alvo.includes(t));
    })
    .sort((a, b) => b.editadaEm.localeCompare(a.editadaEm));
}

/** Exportação em Markdown, agrupada por módulo na ordem da trilha. */
export function diarioEmMarkdown(
  entradas: EntradaDiario[],
  modulos: { id: string; numero: number; titulo: string }[],
  geradoEm: Date,
): string {
  const data = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  const linhas = [`# Meu diário de liderança`, ``, `Exportado em ${data(geradoEm.toISOString())}.`, ``];
  const grupos = [
    ...modulos.map((m) => ({ titulo: `Módulo ${m.numero} · ${m.titulo}`, itens: entradas.filter((e) => e.moduloId === m.id) })),
    { titulo: "Notas sem módulo", itens: entradas.filter((e) => !e.moduloId || !modulos.some((m) => m.id === e.moduloId)) },
  ];
  for (const g of grupos) {
    const itens = g.itens.filter((e) => e.tipo !== "carta").sort((a, b) => a.criadaEm.localeCompare(b.criadaEm));
    if (itens.length === 0) continue;
    linhas.push(`## ${g.titulo}`, ``);
    for (const e of itens) {
      linhas.push(`### ${e.pergunta ?? rotuloTipo[e.tipo]}`, ``, `*${rotuloTipo[e.tipo]} · ${data(e.editadaEm)}*`, ``, e.texto.trim(), ``);
    }
  }
  return linhas.join("\n");
}
