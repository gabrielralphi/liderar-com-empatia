import { describe, expect, it } from "vitest";
import { cenarios, conteudos, licaoPorId } from "@/lib/content";
import { ConteudoModulo } from "@/lib/content/schema";
import { estadoDoCenario, type Caminho } from "@/lib/cenario";
import { progressoModulo, proximaLicao, statusLicao } from "@/lib/progresso";

const m1 = conteudos.m1;

describe("conteúdo do Módulo 1", () => {
  it("tem as 5 lições, simulado, quiz, reflexão e missão, nessa ordem", () => {
    expect(m1.licoes.map((l) => l.etapa)).toEqual(["licao", "licao", "licao", "licao", "licao", "simulado", "quiz", "reflexao", "missao"]);
  });

  it("toda lição termina com uma ação para a semana", () => {
    for (const l of m1.licoes.filter((x) => x.etapa === "licao")) expect(l.telas.at(-1)!.tipo).toBe("acao");
  });

  it("o quiz tem 6 questões e explicação em todas as alternativas", () => {
    const quiz = licaoPorId("m1-quiz")!.licao.telas[0];
    expect(quiz.tipo === "quiz" && quiz.questoes.length).toBe(6);
    if (quiz.tipo === "quiz") for (const q of quiz.questoes) for (const a of q.alternativas) expect(a.explicacao.length).toBeGreaterThan(20);
  });

  it("recusa conteúdo com duas alternativas corretas", () => {
    const quebrado = structuredClone(m1);
    const t = quebrado.licoes.find((l) => l.id === "m1-quiz")!.telas[0];
    if (t.tipo === "quiz") t.questoes[0].alternativas.forEach((a) => (a.correta = true));
    expect(ConteudoModulo.safeParse(quebrado).success).toBe(false);
  });

  it("recusa classificação com resposta fora das categorias", () => {
    const quebrado = structuredClone(m1);
    const t = quebrado.licoes[1].telas.find((x) => x.tipo === "classificacao")!;
    if (t.tipo === "classificacao") t.itens[0].correta = 9;
    expect(ConteudoModulo.safeParse(quebrado).success).toBe(false);
  });
});

describe("simulado do Módulo 1: o PR travado", () => {
  const c = cenarios["m1-cenario-pr-travado"];
  const rotas: Caminho[] = [];
  const visitar = (caminho: Caminho) => {
    const e = estadoDoCenario(c, caminho);
    if (e.tipo === "final") return void rotas.push(caminho);
    for (const esc of e.no.choices) visitar([...caminho, { noId: e.noId, escolhaId: esc.id }]);
  };
  visitar([]);
  const contagem = (fim: string) => rotas.filter((r) => estadoDoCenario(c, r).noId === fim).length;

  it("tem 36 rotas, e o melhor final é raro de propósito (3 de 36)", () => {
    expect(rotas).toHaveLength(36);
    expect(contagem("fim-virada")).toBe(3);
    expect(contagem("fim-heroi")).toBe(11);
    expect(contagem("fim-em-construcao")).toBe(22);
  });
});

describe("progresso do módulo", () => {
  it("começa pela primeira lição e anda conforme as lições são concluídas", () => {
    expect(proximaLicao(m1, [], [])!.id).toBe("m1-l1");
    const feita = { licaoId: "m1-l1", moduloId: "m1", telaAtual: 6, estado: {}, iniciadaEm: "a", concluidaEm: "b" };
    expect(proximaLicao(m1, [feita], [])!.id).toBe("m1-l2");
    expect(progressoModulo(m1, [feita], [])).toBeCloseTo(1 / 9);
  });

  it("prefere retomar uma lição em andamento", () => {
    const andando = { licaoId: "m1-l3", moduloId: "m1", telaAtual: 2, estado: {}, iniciadaEm: "a" };
    expect(proximaLicao(m1, [andando], [])!.id).toBe("m1-l3");
    expect(statusLicao("m1-l3", [andando], [])).toBe("em-andamento");
  });

  it("a missão só conta como concluída quando foi marcada como feita", () => {
    const adiada = { missaoId: "m1-missao", moduloId: "m1", passos: [], status: "adiada" as const };
    expect(statusLicao("m1-missao", [], [adiada], "missao")).toBe("em-andamento");
    expect(statusLicao("m1-missao", [], [{ ...adiada, status: "feita" }], "missao")).toBe("concluida");
  });
});

describe("Módulo 5: feedback", () => {
  const m5 = conteudos.m5;
  it("segue o mesmo formato do Módulo 1, com reescritas nas lições 5.2 e 5.3", () => {
    expect(m5.licoes.map((l) => l.etapa)).toEqual(["licao", "licao", "licao", "licao", "licao", "simulado", "quiz", "reflexao", "missao"]);
    const reescritas = m5.licoes.flatMap((l) => l.telas.filter((t) => t.tipo === "reescrita").map(() => l.id));
    expect(reescritas).toEqual(["m5-l2", "m5-l2", "m5-l3"]);
  });

  it("o simulado tem 48 rotas e a franqueza radical só vem com um caminho consistente", () => {
    const c = cenarios["m5-cenario-review-bruno"];
    const fins: Record<string, number> = {};
    const visitar = (caminho: Caminho) => {
      const e = estadoDoCenario(c, caminho);
      if (e.tipo === "final") return void (fins[e.noId] = (fins[e.noId] ?? 0) + 1);
      for (const esc of e.no.choices) visitar([...caminho, { noId: e.noId, escolhaId: esc.id }]);
    };
    visitar([]);
    expect(fins).toEqual({ "fim-franqueza": 2, "fim-agressividade": 15, "fim-empatia-ruinosa": 31 });
  });
});
