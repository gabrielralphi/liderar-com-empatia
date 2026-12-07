import { describe, expect, it } from "vitest";
import { diarioEmMarkdown, filtrarDiario, normalizar } from "@/lib/diario";
import type { EntradaDiario } from "@/lib/storage/types";

const e = (id: string, extra: Partial<EntradaDiario>): EntradaDiario => ({
  id, tipo: "reflexao", texto: "", criadaEm: "2026-12-01T10:00:00Z", editadaEm: "2026-12-01T10:00:00Z", ...extra,
});
const entradas = [
  e("carta", { tipo: "carta", texto: "Quero ser um líder que escuta." }),
  e("a", { moduloId: "m1", pergunta: "Inventário do herói", texto: "Revisar PRs de cobrança.", editadaEm: "2026-12-02T10:00:00Z" }),
  e("b", { moduloId: "m5", tipo: "missao", texto: "Dei o feedback para a L. sobre testes.", editadaEm: "2026-12-05T10:00:00Z" }),
  e("c", { tipo: "livre", texto: "Ideia: retro com formato Sailboat.", editadaEm: "2026-12-03T10:00:00Z" }),
];

describe("diário", () => {
  it("busca ignora acentos e maiúsculas, e exige todos os termos", () => {
    expect(normalizar("Reflexão")).toBe("reflexao");
    expect(filtrarDiario(entradas, { busca: "heroi" }).map((x) => x.id)).toEqual(["a"]);
    expect(filtrarDiario(entradas, { busca: "feedback testes" }).map((x) => x.id)).toEqual(["b"]);
    expect(filtrarDiario(entradas, { busca: "feedback cobrança" })).toHaveLength(0);
  });

  it("deixa a carta de fora, filtra por módulo e tipo e ordena pelas mais recentes", () => {
    expect(filtrarDiario(entradas, {}).map((x) => x.id)).toEqual(["b", "c", "a"]);
    expect(filtrarDiario(entradas, { moduloId: "m5" }).map((x) => x.id)).toEqual(["b"]);
    expect(filtrarDiario(entradas, { tipo: "livre" }).map((x) => x.id)).toEqual(["c"]);
  });

  it("exporta em Markdown agrupado por módulo, sem a carta", () => {
    const md = diarioEmMarkdown(entradas, [{ id: "m1", numero: 1, titulo: "A virada de chave" }, { id: "m5", numero: 5, titulo: "Feedback" }], new Date("2026-12-07T12:00:00Z"));
    expect(md).toContain("## Módulo 1 · A virada de chave");
    expect(md).toContain("### Inventário do herói");
    expect(md).toContain("## Notas sem módulo");
    expect(md.indexOf("Módulo 1")).toBeLessThan(md.indexOf("Módulo 5"));
    expect(md).not.toContain("líder que escuta");
  });
});
