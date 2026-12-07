import { describe, expect, it } from "vitest";
import { fontes } from "@/lib/content";
import { validarConteudo } from "@/lib/content/validar";

describe("validação do conteúdo", () => {
  it("todo o conteúdo do curso passa nos schemas e nas ligações entre arquivos", () => {
    expect(() => validarConteudo()).not.toThrow();
  });

  it("uma técnica citada num cenário sem card quebra a validação", () => {
    const original = fontes.cenarios[0];
    const c = structuredClone(original) as { techniques: string[] };
    c.techniques = [...c.techniques, "tecnica-que-nao-existe"];
    fontes.cenarios[0] = c;
    try {
      expect(() => validarConteudo()).toThrow(/tecnica-que-nao-existe/);
    } finally {
      fontes.cenarios[0] = original;
    }
  });
});
