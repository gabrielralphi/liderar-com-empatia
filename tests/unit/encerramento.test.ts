import { describe, expect, it } from "vitest";
import { conteudos, simuladoFinal } from "@/lib/content";
import { competenciaIds } from "@/lib/content/schema";
import {
  CONTEXTO_SIMULADO_FINAL,
  ID_PLANO,
  cargaHoraria,
  cartaAberta,
  certificadoLiberado,
  etapasEncerramento,
  planoCompleto,
  planoEmMarkdown,
  relatorioSimulado,
  type EstadoEncerramento,
} from "@/lib/encerramento";
import type { ProgressoLicao, RespostaQuestao, StatusMissao } from "@/lib/storage";

const quando = "2026-12-01T10:00:00.000Z";
const qs = simuladoFinal.questoes;
const responder = (certa: (i: number) => boolean): RespostaQuestao[] =>
  qs.map((q, i) => {
    const alt = q.alternativas.findIndex((a) => a.correta === certa(i));
    return { id: `${CONTEXTO_SIMULADO_FINAL}:${q.id}`, questaoId: q.id, contexto: CONTEXTO_SIMULADO_FINAL, alternativa: alt, correta: certa(i), respondidaEm: quando };
  });

function tudoConcluido(): { progresso: ProgressoLicao[]; missoes: StatusMissao[] } {
  const progresso: ProgressoLicao[] = [];
  const missoes: StatusMissao[] = [];
  for (const c of Object.values(conteudos))
    for (const l of c.licoes)
      if (l.etapa === "missao") missoes.push({ missaoId: l.id, moduloId: c.moduloId, passos: [true], status: "feita", feitaEm: quando });
      else progresso.push({ licaoId: l.id, moduloId: c.moduloId, telaAtual: 0, estado: {}, iniciadaEm: quando, concluidaEm: quando });
  return { progresso, missoes };
}
const vazio: EstadoEncerramento = { perfil: null, diagnosticos: [], diario: [], progresso: [], respostas: [], missoes: [] };

describe("Simulado final: conteúdo", () => {
  it("tem de 20 a 30 questões, o mesmo número por competência, cenários e conceitos", () => {
    expect(qs.length).toBeGreaterThanOrEqual(20);
    expect(qs.length).toBeLessThanOrEqual(30);
    const porComp = competenciaIds.map((c) => qs.filter((q) => q.competencia === c).length);
    expect(new Set(porComp).size).toBe(1);
    expect(qs.some((q) => q.tipo === "cenario")).toBe(true);
    expect(qs.some((q) => q.tipo === "conceito")).toBe(true);
  });
  it("toda questão de cenário tem contexto, e as ids não se repetem", () => {
    for (const q of qs.filter((x) => x.tipo === "cenario")) expect(q.contexto, q.id).toBeTruthy();
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
  });
  it("a alternativa certa não se concentra numa posição", () => {
    const pos = [0, 1, 2, 3].map((p) => qs.filter((q) => q.alternativas[p].correta).length);
    expect(Math.max(...pos)).toBeLessThanOrEqual(Math.ceil(qs.length / 2));
  });
});

describe("Simulado final: relatório", () => {
  it("sem respostas, nada concluído", () => {
    const r = relatorioSimulado(qs, []);
    expect(r).toMatchObject({ respondidas: 0, concluido: false, nota: 0 });
  });
  it("tudo certo dá 100 em todas as competências e nada a reforçar", () => {
    const r = relatorioSimulado(qs, responder(() => true));
    expect(r.concluido).toBe(true);
    expect(r.nota).toBe(100);
    expect(Object.values(r.notas).every((n) => n === 100)).toBe(true);
    expect(r.reforcar).toEqual([]);
  });
  it("aponta a competência mais fraca primeiro", () => {
    const fracas = new Set(qs.filter((q) => q.competencia === "conflito").map((q) => q.id));
    const quaseFraca = qs.filter((q) => q.competencia === "energia").map((q) => q.id)[0];
    const r = relatorioSimulado(qs, responder((i) => !fracas.has(qs[i].id) && qs[i].id !== quaseFraca));
    expect(r.notas.conflito).toBe(0);
    expect(r.notas.energia).toBe(75);
    expect(r.reforcar).toEqual(["conflito"]);
  });
  it("ignora respostas de outros contextos", () => {
    const r = relatorioSimulado(qs, responder(() => true).map((x) => ({ ...x, contexto: "m1-quiz" })));
    expect(r.respondidas).toBe(0);
  });
});

describe("Etapas e certificado", () => {
  it("o certificado exige módulos, simulado, diagnóstico e plano; a carta é opcional", () => {
    const base = { ...vazio, ...tudoConcluido() };
    expect(certificadoLiberado(base, conteudos, qs)).toBe(false);
    const completo: EstadoEncerramento = {
      ...base,
      respostas: responder(() => true),
      diagnosticos: [{ momento: "fim", respostas: {}, notas: { escuta: 1, feedback: 1, delegacao: 1, conflito: 1, seguranca: 1, energia: 1 }, feitoEm: quando }],
      diario: [{ id: ID_PLANO, tipo: "plano-30-60-90", texto: "# Plano", criadaEm: quando, editadaEm: quando }],
    };
    expect(certificadoLiberado(completo, conteudos, qs)).toBe(true);
    expect(etapasEncerramento(completo, conteudos, qs).find((e) => e.id === "carta")!.feita).toBe(false);
    expect(certificadoLiberado({ ...completo, diario: [] }, conteudos, qs)).toBe(false);
  });

  it("a carta abre com o encerramento ou 90 dias depois do início", () => {
    const perfil = { iniciadoEm: "2026-09-01T10:00:00.000Z" };
    expect(cartaAberta(perfil, false, new Date("2026-11-20T10:00:00Z"))).toBe(false);
    expect(cartaAberta(perfil, false, new Date("2026-12-01T10:00:00Z"))).toBe(true);
    expect(cartaAberta(perfil, true, new Date("2026-09-02T10:00:00Z"))).toBe(true);
    expect(cartaAberta(null, false)).toBe(false);
  });
});

describe("Plano 30-60-90", () => {
  const dados = { d30: "Listening tour com o time", "d30-sinal": "Diagnóstico publicado", d60: "Deploy em 30 minutos", "d60-sinal": "Três deploys seguidos", d90: "Acordos de trabalho do time", "d90-sinal": "O time apresenta os OKRs" };
  it("precisa de objetivo e sinal em cada fase", () => {
    expect(planoCompleto(dados)).toBe(true);
    expect(planoCompleto({ ...dados, "d60-sinal": "" })).toBe(false);
  });
  it("vira Markdown agrupado por fase, sem campos vazios", () => {
    const md = planoEmMarkdown({ ...dados, riscos: "  " }, "8 de dezembro de 2026", "Ana");
    expect(md).toContain("# Plano 30-60-90 · Ana");
    expect(md).toContain("## Dias 31 a 60 · Contribuir");
    expect(md).not.toContain("Riscos");
    expect(md.indexOf("Dias 1 a 30")).toBeLessThan(md.indexOf("Dias 61 a 90"));
  });
  it("carga horária arredondada em meia hora", () => {
    expect(cargaHoraria(515)).toBe("8,5 horas");
    expect(cargaHoraria(540)).toBe("9 horas");
  });
});

describe("Reforço por competência", () => {
  it("aponta para módulos e técnicas que existem e tratam da competência", async () => {
    const { reforcoPorCompetencia } = await import("@/lib/encerramento");
    const { modulos, tecnicaPorId } = await import("@/lib/content");
    for (const c of competenciaIds) {
      const r = reforcoPorCompetencia[c];
      for (const m of r.modulos) expect(modulos.find((x) => x.id === m)?.competencias, `${c}/${m}`).toContain(c);
      for (const t of r.tecnicas) expect(tecnicaPorId[t], `${c}/${t}`).toBeDefined();
    }
  });
});
