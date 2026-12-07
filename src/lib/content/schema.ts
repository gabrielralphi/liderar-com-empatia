import { z } from "zod";

export const competenciaIds = ["escuta", "feedback", "delegacao", "conflito", "seguranca", "energia"] as const;
export const CompetenciaId = z.enum(competenciaIds);
export type CompetenciaId = z.infer<typeof CompetenciaId>;

export const Competencia = z.object({
  id: CompetenciaId,
  nome: z.string().min(1),
  descricao: z.string().min(1),
});
export type Competencia = z.infer<typeof Competencia>;

export const PerguntaDiagnostico = z.object({
  id: z.string().min(1),
  competencia: CompetenciaId,
  afirmacao: z.string().min(1),
  invertida: z.boolean(),
});
export type PerguntaDiagnostico = z.infer<typeof PerguntaDiagnostico>;

export const Diagnostico = z.object({
  escala: z.array(z.string()).length(5),
  instrucao: z.string(),
  perguntas: z.array(PerguntaDiagnostico).min(8).max(12),
});
export type Diagnostico = z.infer<typeof Diagnostico>;

export const Modulo = z.object({
  id: z.string().regex(/^m\d+$/),
  numero: z.number().int().min(1).max(12),
  titulo: z.string().min(1),
  promessa: z.string().min(1),
  duracaoMin: z.number().int().positive(),
  competencias: z.array(CompetenciaId).min(1),
  desafios: z.array(z.string()),
  medos: z.array(z.string()),
});
export type Modulo = z.infer<typeof Modulo>;

const Opcao = z.object({ id: z.string(), rotulo: z.string() });
export type Opcao = z.infer<typeof Opcao>;
export const OpcoesContexto = z.object({
  tamanhoTime: z.array(Opcao),
  senioridade: z.array(Opcao),
  modalidade: z.array(Opcao),
  agentesIA: z.array(Opcao),
  medos: z.array(Opcao),
  desafios: z.array(Opcao),
});
export type OpcoesContexto = z.infer<typeof OpcoesContexto>;

/* ---------- Cenário ramificado (mesmo formato do Módulo 1) ---------- */

export const DimensaoId = z.enum(["time", "resultado", "confianca"]);
export type DimensaoId = z.infer<typeof DimensaoId>;
export const Efeitos = z.partialRecord(DimensaoId, z.number().int().min(-2).max(2));
export type Efeitos = z.infer<typeof Efeitos>;

export const Escolha = z.object({
  id: z.string(),
  text: z.string().min(1),
  effects: Efeitos,
  feedback: z.object({ title: z.string(), body: z.string() }),
  next: z.string().nullable(),
  tags: z.array(z.string()).optional(),
});
export type Escolha = z.infer<typeof Escolha>;

export const NoDecisao = z.object({
  type: z.literal("decision"),
  step: z.number().int().positive(),
  when: z.string().optional(),
  narrative: z.array(z.string()).min(1),
  prompt: z.string(),
  choices: z.array(Escolha).min(2).max(4),
});
export type NoDecisao = z.infer<typeof NoDecisao>;

export const NoFinal = z.object({
  type: z.literal("ending"),
  tone: z.enum(["bom", "misto", "ruim"]),
  title: z.string(),
  when: z.string().optional(),
  narrative: z.array(z.string()),
  lesson: z.string(),
  takeaways: z.array(z.string()),
  relatedLessons: z.array(z.string()),
});
export type NoFinal = z.infer<typeof NoFinal>;

export type Condicao =
  | { totalAtLeast: Partial<Record<DimensaoId, number>> }
  | { totalAtMost: Partial<Record<DimensaoId, number>> }
  | { lastChoiceTag: string }
  | { tagCountAtLeast: { tag: string; count: number } }
  | { any: Condicao[] }
  | { all: Condicao[] };

export const Condicao: z.ZodType<Condicao> = z.lazy(() =>
  z.union([
    z.object({ totalAtLeast: z.partialRecord(DimensaoId, z.number()) }).strict(),
    z.object({ totalAtMost: z.partialRecord(DimensaoId, z.number()) }).strict(),
    z.object({ lastChoiceTag: z.string() }).strict(),
    z.object({ tagCountAtLeast: z.object({ tag: z.string(), count: z.number().int() }) }).strict(),
    z.object({ any: z.array(Condicao) }).strict(),
    z.object({ all: z.array(Condicao) }).strict(),
  ]),
);

export const Cenario = z
  .object({
    id: z.string(),
    moduleId: z.string().nullable(),
    kind: z.literal("branching-scenario"),
    title: z.string(),
    subtitle: z.string().optional(),
    estimatedMinutes: z.number().positive(),
    competencies: z.array(CompetenciaId),
    techniques: z.array(z.string()),
    dimensions: z.array(z.object({ id: DimensaoId, label: z.string(), description: z.string() })),
    cast: z.array(z.object({ id: z.string(), name: z.string(), role: z.string() })),
    startNodeId: z.string(),
    endingRules: z
      .array(z.object({ ending: z.string(), when: z.union([z.literal("default"), Condicao]), why: z.string() }))
      .min(1),
    nodes: z.record(z.string(), z.discriminatedUnion("type", [NoDecisao, NoFinal])),
  })
  .superRefine((c, ctx) => {
    // Integridade do grafo: falha no build, não na tela de quem está aprendendo.
    if (!c.nodes[c.startNodeId]) ctx.addIssue({ code: "custom", message: `startNodeId "${c.startNodeId}" não existe` });
    for (const [id, no] of Object.entries(c.nodes)) {
      if (no.type !== "decision") continue;
      for (const e of no.choices) {
        if (e.next !== null && c.nodes[e.next]?.type !== "decision") {
          ctx.addIssue({ code: "custom", message: `escolha "${e.id}" em "${id}" aponta para "${e.next}", que não é um nó de decisão` });
        }
      }
    }
    for (const r of c.endingRules) {
      if (c.nodes[r.ending]?.type !== "ending") ctx.addIssue({ code: "custom", message: `regra aponta para final inexistente "${r.ending}"` });
    }
    if (c.endingRules.at(-1)?.when !== "default") ctx.addIssue({ code: "custom", message: "a última endingRule precisa ser \"default\"" });
  });
export type Cenario = z.infer<typeof Cenario>;
