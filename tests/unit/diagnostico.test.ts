import { describe, expect, it } from "vitest";
import { diagnostico } from "@/lib/content";
import { calcularNotas, competenciasOrdenadas, diagnosticoCompleto } from "@/lib/diagnostico";

const perguntas = diagnostico.perguntas;
const todas = (f: (invertida: boolean) => number) => Object.fromEntries(perguntas.map((p) => [p.id, f(p.invertida)]));

describe("diagnóstico", () => {
  it("tem 12 perguntas, 2 por competência, com pelo menos uma invertida", () => {
    expect(perguntas).toHaveLength(12);
    const porComp = new Map<string, number>();
    for (const p of perguntas) porComp.set(p.competencia, (porComp.get(p.competencia) ?? 0) + 1);
    expect([...porComp.values()]).toEqual([2, 2, 2, 2, 2, 2]);
    expect(perguntas.some((p) => p.invertida)).toBe(true);
  });

  it("a melhor resposta possível dá 100 em tudo, considerando as invertidas", () => {
    const notas = calcularNotas(perguntas, todas((inv) => (inv ? 1 : 5)));
    expect(Object.values(notas)).toEqual([100, 100, 100, 100, 100, 100]);
  });

  it("a pior resposta possível dá 0 em tudo", () => {
    const notas = calcularNotas(perguntas, todas((inv) => (inv ? 5 : 1)));
    expect(Object.values(notas)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("responder 3 em tudo dá 50 em tudo", () => {
    expect(Object.values(calcularNotas(perguntas, todas(() => 3)))).toEqual([50, 50, 50, 50, 50, 50]);
  });

  it("inverte a pergunta invertida dentro da competência", () => {
    // escuta: esc-1 (normal) = 5, esc-2 (invertida) = 5 → (5 + 1) / 2 = 3 → 50
    const notas = calcularNotas(perguntas, { ...todas(() => 3), "esc-1": 5, "esc-2": 5 });
    expect(notas.escuta).toBe(50);
    const notas2 = calcularNotas(perguntas, { ...todas(() => 3), "esc-1": 5, "esc-2": 1 });
    expect(notas2.escuta).toBe(100);
  });

  it("recusa resposta fora da escala", () => {
    expect(() => calcularNotas(perguntas, { "esc-1": 6 })).toThrow();
  });

  it("sabe quando o diagnóstico está completo", () => {
    expect(diagnosticoCompleto(perguntas, {})).toBe(false);
    expect(diagnosticoCompleto(perguntas, todas(() => 3))).toBe(true);
  });

  it("ordena da competência mais baixa para a mais alta", () => {
    const ordem = competenciasOrdenadas({ escuta: 80, feedback: 10, delegacao: 40, conflito: 20, seguranca: 90, energia: 60 });
    expect(ordem).toEqual(["feedback", "conflito", "delegacao", "energia", "escuta", "seguranca"]);
  });
});
