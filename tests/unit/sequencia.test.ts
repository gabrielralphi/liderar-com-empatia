import { describe, expect, it } from "vitest";
import { sequenciaAtual } from "@/lib/sequencia";

// 2026-12-09 é uma quarta-feira.
const quarta = new Date(2026, 11, 9, 10);

describe("sequência de dias", () => {
  it("conta dias seguidos até hoje", () => {
    expect(sequenciaAtual(["2026-12-07", "2026-12-08", "2026-12-09"], quarta)).toBe(3);
  });
  it("se hoje ainda não teve uso, conta até ontem", () => {
    expect(sequenciaAtual(["2026-12-07", "2026-12-08"], quarta)).toBe(2);
  });
  it("um dia útil sem uso quebra a sequência", () => {
    expect(sequenciaAtual(["2026-12-07", "2026-12-09"], quarta)).toBe(1);
  });
  it("fim de semana sem uso não quebra", () => {
    expect(sequenciaAtual(["2026-12-04", "2026-12-07", "2026-12-08", "2026-12-09"], quarta)).toBe(4);
  });
  it("sem uso, zero", () => {
    expect(sequenciaAtual([], quarta)).toBe(0);
  });
});
