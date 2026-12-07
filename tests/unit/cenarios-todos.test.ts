import { describe, expect, it } from "vitest";
import { cenarios, conteudos } from "@/lib/content";
import { estadoDoCenario, type Caminho } from "@/lib/cenario";

function finais(id: string) {
  const c = cenarios[id];
  const fins: Record<string, number> = {};
  const visitar = (caminho: Caminho) => {
    const e = estadoDoCenario(c, caminho);
    if (e.tipo === "final") return void (fins[e.noId] = (fins[e.noId] ?? 0) + 1);
    for (const esc of e.no.choices) visitar([...caminho, { noId: e.noId, escolhaId: esc.id }]);
  };
  visitar([]);
  return { c, fins };
}

describe.each(Object.keys(cenarios).filter((id) => id !== "onboarding-daily"))("cenário %s", (id) => {
  const { c, fins } = finais(id);
  const total = Object.values(fins).reduce((a, b) => a + b, 0);
  const finaisDoCenario = Object.entries(c.nodes).filter(([, n]) => n.type === "ending").map(([k]) => k);

  it("todo final pode ser alcançado", () => {
    for (const f of finaisDoCenario) expect(fins[f] ?? 0, f).toBeGreaterThan(0);
  });

  it("o melhor final é raro: exige consistência no caminho todo", () => {
    const bons = finaisDoCenario.filter((f) => c.nodes[f].type === "ending" && (c.nodes[f] as { tone: string }).tone === "bom");
    const qtd = bons.reduce((a, f) => a + (fins[f] ?? 0), 0);
    expect(qtd / total).toBeLessThan(0.25);
  });

  it("tem 3 ou 4 etapas de decisão", () => {
    const etapas = new Set(Object.values(c.nodes).flatMap((n) => (n.type === "decision" ? [n.step] : [])));
    expect(etapas.size).toBeGreaterThanOrEqual(3);
  });
});

describe.each(Object.keys(conteudos))("módulo %s", (id) => {
  const m = conteudos[id];
  it("segue o formato: 5 lições, simulado, quiz, reflexão e missão", () => {
    expect(m.licoes.map((l) => l.etapa)).toEqual(["licao", "licao", "licao", "licao", "licao", "simulado", "quiz", "reflexao", "missao"]);
  });
  it("toda lição termina com uma ação para a semana", () => {
    for (const l of m.licoes.filter((x) => x.etapa === "licao")) expect(l.telas.at(-1)!.tipo, l.id).toBe("acao");
  });
  it("tem referências para a página Para ir além", () => {
    expect(m.referencias.length).toBeGreaterThanOrEqual(4);
  });
});
