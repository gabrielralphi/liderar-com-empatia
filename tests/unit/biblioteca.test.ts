import { describe, expect, it } from "vitest";
import { biblioteca, cenarios, kit, tecnicaPorId } from "@/lib/content";
import { filtrarTecnicas, situacoesNoTexto, sugerirTecnicas } from "@/lib/biblioteca";

const { situacoes, tecnicas } = biblioteca;
const sugerir = (texto: string) => sugerirTecnicas({ texto }, situacoes, tecnicas);
const ids = (texto: string) => sugerir(texto).tecnicas.map((t) => t.id);

describe("Biblioteca de Técnicas", () => {
  it("tem um card para cada técnica citada nos cenários", () => {
    for (const c of Object.values(cenarios)) for (const t of c.techniques) expect(tecnicaPorId[t], `${c.id}: ${t}`).toBeDefined();
  });

  it("cada situação leva a pelo menos duas técnicas", () => {
    for (const s of situacoes) expect(sugerirTecnicas({ situacaoId: s.id }, situacoes, tecnicas).tecnicas.length).toBeGreaterThanOrEqual(2);
  });

  it("cada card tem resumo curto e roteiro de pelo menos 3 passos", () => {
    for (const t of tecnicas) {
      expect(t.resumo.length, t.id).toBeLessThanOrEqual(320);
      expect(t.roteiro.length, t.id).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("Preciso disso agora", () => {
  it("reconhece situações em texto livre, com ou sem acento", () => {
    expect(situacoesNoTexto("O Bruno e a Letícia estão brigando nos PRs", situacoes)[0].id).toBe("conflito-time");
    expect(situacoesNoTexto("estou muito IRRITADA com a mensagem", situacoes)[0].id).toBe("irritado");
    expect(situacoesNoTexto("acabei de assumir um time novo", situacoes)[0].id).toBe("time-novo");
  });

  it("sugere técnicas que fazem sentido", () => {
    expect(ids("estou irritado e quero responder agora")).toContain("pausa");
    expect(ids("o Caio está esgotado, mandando PR de madrugada")).toContain("burnout-maslach");
    expect(ids("a diretoria pediu um ranking de commits por dev")).toContain("dora");
    expect(ids("acabei de assumir um time novo")).toContain("listening-tour");
    expect(ids("tenho uma 1:1 daqui a 10 minutos")).toContain("1-1");
    expect(ids("tivemos um incidente em produção e alguém errou o deploy")).toContain("postmortem-sem-culpa");
  });

  it("mostra primeiro as técnicas priorizadas da situação", () => {
    expect(ids("a Letícia e o Bruno estão discutindo de forma áspera nos PRs")[0]).toBe("conversas-cruciais");
    expect(sugerirTecnicas({ situacaoId: "esgotamento" }, situacoes, tecnicas).tecnicas.map((t) => t.id)).toEqual(["burnout-maslach", "gestao-de-energia", "carga-cognitiva"]);
    for (const s of situacoes)
      expect(sugerirTecnicas({ situacaoId: s.id }, situacoes, tecnicas).tecnicas[0].id, s.id).toBe(s.prioridade[0]);
  });

  it("dá no máximo 3 sugestões", () => {
    expect(ids("conflito, feedback, burnout, prazo, incidente, carreira").length).toBe(3);
  });

  it("citar a técnica pelo nome traz o card dela", () => {
    expect(ids("como faço um GROW?")[0]).toBe("grow");
  });

  it("termos curtos só contam como palavra inteira", () => {
    expect(situacoesNoTexto("bom dia, tudo certo", situacoes).map((s) => s.id)).not.toContain("mudanca-trabalho");
    expect(situacoesNoTexto("o time vai usar IA nos PRs", situacoes).map((s) => s.id)).toContain("mudanca-trabalho");
  });

  it("texto vazio ou sem relação não sugere nada", () => {
    expect(sugerir("").tecnicas).toEqual([]);
    expect(sugerir("receita de bolo de cenoura").tecnicas).toEqual([]);
  });

  it("a situação escolhida manda, mesmo com texto", () => {
    const s = sugerirTecnicas({ situacaoId: "reconhecer", texto: "incidente" }, situacoes, tecnicas);
    expect(s.situacoes.map((x) => x.id)).toEqual(["reconhecer"]);
    expect(s.tecnicas[0].situacoes).toContain("reconhecer");
  });
});

describe("Busca na Biblioteca", () => {
  it("acha por nome e autor, sem acento, e filtra por módulo", () => {
    expect(filtrarTecnicas(tecnicas, { busca: "seguranca psicologica" }).map((t) => t.id)).toContain("seguranca-psicologica");
    expect(filtrarTecnicas(tecnicas, { busca: "edmondson" }).length).toBeGreaterThanOrEqual(2);
    expect(filtrarTecnicas(tecnicas, { moduloId: "m10" }).every((t) => t.moduloId === "m10")).toBe(true);
  });
});

describe("Kit do líder", () => {
  it("tem os cinco modelos prometidos", () => {
    for (const id of ["pauta-1-1", "roteiro-feedback", "plano-30-60-90", "onboarding-pessoa", "pesquisa-lideranca"])
      expect(kit.find((k) => k.id === id), id).toBeDefined();
  });

  it("a pesquisa tem exatamente 7 perguntas de escala", () => {
    const p = kit.find((k) => k.id === "pesquisa-lideranca")!;
    expect(p.modelo.match(/^\d\. /gm)?.length).toBe(7);
  });
});
