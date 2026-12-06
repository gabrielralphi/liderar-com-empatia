import { describe, expect, it } from "vitest";
import { modulos, nomeCompetencia } from "@/lib/content";
import { recomendarTrilha } from "@/lib/trilha";

const neutro = { escuta: 50, feedback: 50, delegacao: 50, conflito: 50, seguranca: 50, energia: 50 };

describe("trilha recomendada", () => {
  it("sempre começa no Módulo 1, termina no 12 e inclui os 12 uma vez", () => {
    const t = recomendarTrilha(modulos, neutro, {}, nomeCompetencia);
    expect(t).toHaveLength(12);
    expect(t[0].moduloId).toBe("m1");
    expect(t.at(-1)!.moduloId).toBe("m12");
    expect(new Set(t.map((x) => x.moduloId)).size).toBe(12);
  });

  it("traz para o começo o módulo da competência mais baixa", () => {
    const t = recomendarTrilha(modulos, { ...neutro, seguranca: 0 }, {}, nomeCompetencia);
    expect(t[1].moduloId).toBe("m6");
    expect(t[1].motivo).toContain("Segurança psicológica");
  });

  it("o desafio informado pesa mais que uma diferença pequena de nota", () => {
    const t = recomendarTrilha(modulos, { ...neutro, escuta: 40 }, { maiorDesafio: "stakeholders" }, nomeCompetencia);
    expect(t[1].moduloId).toBe("m10");
    expect(t[1].motivo).toBe("Ligado ao desafio que você apontou.");
  });

  it("só explica o motivo dos 3 primeiros módulos do meio, além do 1 e do 12", () => {
    const t = recomendarTrilha(modulos, neutro, { maiorDesafio: "feedback" }, nomeCompetencia);
    expect(t.slice(4, -1).every((x) => x.motivo === null)).toBe(true);
    expect(t[0].motivo).not.toBeNull();
    expect(t.at(-1)!.motivo).not.toBeNull();
  });

  it("é determinística", () => {
    const a = recomendarTrilha(modulos, neutro, { maiorDesafio: "tempo", maiorMedo: "prazo" }, nomeCompetencia);
    const b = recomendarTrilha(modulos, neutro, { maiorDesafio: "tempo", maiorMedo: "prazo" }, nomeCompetencia);
    expect(a).toEqual(b);
  });
});
