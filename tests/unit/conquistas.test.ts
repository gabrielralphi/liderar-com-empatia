import { describe, expect, it } from "vitest";
import { cenarios, conteudos } from "@/lib/content";
import { calcularConquistas, type EstadoLider } from "@/lib/conquistas";
import { moduloFinalLiberado, modulosConcluidos } from "@/lib/progresso";
import { melhorSequencia } from "@/lib/sequencia";
import type { ProgressoLicao, StatusMissao } from "@/lib/storage";

const quando = "2026-12-01T10:00:00.000Z";

/** Progresso de módulos inteiros concluídos, como o player gravaria. */
function concluir(ids: string[]): { progresso: ProgressoLicao[]; missoes: StatusMissao[] } {
  const progresso: ProgressoLicao[] = [];
  const missoes: StatusMissao[] = [];
  for (const id of ids)
    for (const l of conteudos[id].licoes) {
      if (l.etapa === "missao") missoes.push({ missaoId: l.id, moduloId: id, passos: [true], status: "feita", feitaEm: quando });
      else progresso.push({ licaoId: l.id, moduloId: id, telaAtual: 0, estado: {}, iniciadaEm: quando, concluidaEm: quando });
    }
  return { progresso, missoes };
}

const vazio: EstadoLider = { perfil: null, diagnosticos: [], tentativas: [], diario: [], diasAtivos: [], progresso: [], respostas: [], missoes: [] };
const pegar = (e: EstadoLider, id: string) => calcularConquistas(e, conteudos, cenarios).find((c) => c.id === id)!;

describe("Módulo 12 e radar do meio", () => {
  const onze = Object.keys(conteudos).filter((id) => id !== "m12");

  it("o Módulo 12 só abre com os outros 11 concluídos", () => {
    const quase = concluir(onze.slice(0, 10));
    expect(moduloFinalLiberado(conteudos, quase.progresso, quase.missoes)).toBe(false);
    const todos = concluir(onze);
    expect(moduloFinalLiberado(conteudos, todos.progresso, todos.missoes)).toBe(true);
  });

  it("um módulo só conta como concluído com a missão feita", () => {
    const c = concluir(["m1"]);
    expect(modulosConcluidos(conteudos, c.progresso, c.missoes)).toEqual(["m1"]);
    expect(modulosConcluidos(conteudos, c.progresso, [])).toEqual([]);
  });

  it("meio do caminho chega no sexto módulo", () => {
    expect(pegar({ ...vazio, ...concluir(onze.slice(0, 5)) }, "meio-do-caminho").conquistada).toBe(false);
    expect(pegar({ ...vazio, ...concluir(onze.slice(0, 6)) }, "meio-do-caminho").conquistada).toBe(true);
  });
});

describe("Conquistas", () => {
  it("começa sem nenhuma", () => {
    expect(calcularConquistas(vazio, conteudos, cenarios).filter((c) => c.conquistada)).toEqual([]);
  });

  it("cada missão feita vira a conquista escrita no conteúdo", () => {
    const lista = calcularConquistas({ ...vazio, ...concluir(["m5"]) }, conteudos, cenarios);
    const daMissao = lista.find((c) => c.id === "m5-missao")!;
    expect(daMissao.tipo).toBe("missao");
    expect(daMissao.titulo.length).toBeGreaterThan(5);
    expect(lista.find((c) => c.id === "primeiro-modulo")!.conquistada).toBe(true);
  });

  it("bom desfecho e explorar caminhos vêm dos simulados", () => {
    const c = cenarios["m10-cenario-commits-por-dev"];
    const finais = Object.entries(c.nodes).filter(([, n]) => n.type === "ending");
    const tentativa = (finalId: string, i: number) => ({ id: `t${i}`, cenarioId: c.id, caminho: [], finalId, feitaEm: quando });
    const bom = finais.find(([, n]) => n.type === "ending" && n.tone === "bom")![0];
    const um = { ...vazio, tentativas: [tentativa(bom, 1)] };
    expect(pegar(um, "bom-final").conquistada).toBe(true);
    expect(pegar(um, "explorou").conquistada).toBe(false);
    const tres = { ...vazio, tentativas: finais.map(([id], i) => tentativa(id, i)) };
    expect(pegar(tres, "explorou").conquistada).toBe(true);
  });

  it("o simulado do onboarding não conta", () => {
    const c = cenarios["onboarding-daily"];
    const bom = Object.entries(c.nodes).find(([, n]) => n.type === "ending" && n.tone === "bom")![0];
    expect(pegar({ ...vazio, tentativas: [{ id: "x", cenarioId: c.id, caminho: [], finalId: bom, feitaEm: quando }] }, "bom-final").conquistada).toBe(false);
  });

  it("quiz sem erro exige todas as questões certas", () => {
    const quiz = conteudos.m3.licoes.find((l) => l.etapa === "quiz")!;
    const tela = quiz.telas[0];
    if (tela.tipo !== "quiz") throw new Error("esperava quiz");
    const respostas = tela.questoes.map((q) => ({ id: `${quiz.id}:${q.id}`, questaoId: q.id, contexto: quiz.id, alternativa: 0, correta: true, respondidaEm: quando }));
    expect(pegar({ ...vazio, respostas }, "quiz-perfeito").conquistada).toBe(true);
    expect(pegar({ ...vazio, respostas: respostas.map((r, i) => (i === 0 ? { ...r, correta: false } : r)) }, "quiz-perfeito").conquistada).toBe(false);
  });
});

describe("Melhor sequência", () => {
  it("conta dias úteis seguidos e atravessa o fim de semana", () => {
    // 2026-12-03 é quinta. Qui, sex, (sáb e dom sem uso), seg, ter = 4.
    expect(melhorSequencia(["2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08"])).toBe(4);
  });
  it("quebra num dia útil sem uso", () => {
    expect(melhorSequencia(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-07"])).toBe(2);
  });
  it("vazio é zero e repetidos não contam duas vezes", () => {
    expect(melhorSequencia([])).toBe(0);
    expect(melhorSequencia(["2026-12-01", "2026-12-01"])).toBe(1);
  });
});
