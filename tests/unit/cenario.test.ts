import { describe, expect, it } from "vitest";
import { cenarioOnboarding } from "@/lib/content";
import { Cenario } from "@/lib/content/schema";
import { estadoDoCenario, totalDeEtapas, type Caminho } from "@/lib/cenario";

const c = cenarioOnboarding;

/** Todos os caminhos possíveis do início até um final. */
function todosOsCaminhos(cen: typeof c): Caminho[] {
  const saida: Caminho[] = [];
  const visitar = (caminho: Caminho) => {
    const e = estadoDoCenario(cen, caminho);
    if (e.tipo === "final") return void saida.push(caminho);
    for (const esc of e.no.choices) visitar([...caminho, { noId: e.noId, escolhaId: esc.id }]);
  };
  visitar([]);
  return saida;
}

const finalDe = (...escolhas: [string, string][]) => {
  const e = estadoDoCenario(c, escolhas.map(([noId, escolhaId]) => ({ noId, escolhaId })));
  if (e.tipo !== "final") throw new Error("não terminou");
  return e.noId;
};

describe("motor de cenário ramificado", () => {
  it("começa no nó inicial, na etapa 1 de 2", () => {
    const e = estadoDoCenario(c, []);
    expect(e.tipo).toBe("decisao");
    expect(e.noId).toBe("n1");
    expect(totalDeEtapas(c)).toBe(2);
  });

  it("todo caminho termina em um final, e os 3 finais são alcançáveis", () => {
    const caminhos = todosOsCaminhos(c);
    expect(caminhos).toHaveLength(7);
    const finais = new Set(caminhos.map((p) => (estadoDoCenario(c, p) as { noId: string }).noId));
    expect(finais).toEqual(new Set(["fim-discordancia-util", "fim-meio-caminho", "fim-racha"]));
  });

  it("o final depende do caminho inteiro, não só da última escolha", () => {
    expect(finalDe(["n1", "n1-b"], ["n2-conversa", "n2-conversa-a"])).toBe("fim-discordancia-util");
    // Mesma boa escolha final, mas depois de cortar o Bruno na daily: não chega ao melhor final.
    expect(finalDe(["n1", "n1-a"], ["n2-corte", "n2-corte-a"])).toBe("fim-meio-caminho");
    expect(finalDe(["n1", "n1-a"], ["n2-corte", "n2-corte-b"])).toBe("fim-racha");
    expect(finalDe(["n1", "n1-c"], ["n2-recuo", "n2-recuo-b"])).toBe("fim-racha");
  });

  it("soma os efeitos de todas as escolhas", () => {
    const e = estadoDoCenario(c, [
      { noId: "n1", escolhaId: "n1-b" },
      { noId: "n2-conversa", escolhaId: "n2-conversa-a" },
    ]);
    expect(e.tipo === "final" && e.totais).toEqual({ time: 3, resultado: 2, confianca: 3 });
  });

  it("recusa uma escolha que não existe no nó", () => {
    expect(() => estadoDoCenario(c, [{ noId: "n1", escolhaId: "n2-corte-a" }])).toThrow();
  });

  it("a validação de conteúdo pega escolha apontando para nó inexistente", () => {
    const quebrado = structuredClone(c) as Record<string, unknown> & { nodes: Record<string, { choices?: { next: string | null }[] }> };
    quebrado.nodes["n1"].choices![0].next = "nao-existe";
    const r = Cenario.safeParse(quebrado);
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toContain("nao-existe");
  });

  it("a validação exige que a última regra de final seja a padrão", () => {
    const quebrado = structuredClone(c);
    quebrado.endingRules = quebrado.endingRules.slice(0, 2);
    expect(Cenario.safeParse(quebrado).success).toBe(false);
  });
});
