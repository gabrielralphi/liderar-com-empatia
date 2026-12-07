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

/* ---------- Lições e telas ---------- */

const Md = z.string().min(1); // texto em Markdown

export const TelaTexto = z.object({ tipo: z.literal("texto"), rotulo: z.string().optional(), titulo: z.string(), corpo: Md });
export const TelaEnquete = z.object({
  tipo: z.literal("enquete"),
  rotulo: z.string().optional(),
  narrativa: Md,
  pergunta: z.string(),
  opcoes: z.array(z.string()).min(2),
  devolutiva: Md,
});
export const TelaBomRuim = z.object({
  tipo: z.literal("bom-ruim"),
  titulo: z.string(),
  versoes: z
    .array(z.object({ rotulo: z.string(), tom: z.enum(["bom", "ruim"]), texto: Md, consequencia: Md.optional() }))
    .length(2),
  nota: Md.optional(),
});
export const TelaClassificacao = z
  .object({
    tipo: z.literal("classificacao"),
    titulo: z.string(),
    instrucao: Md,
    categorias: z.array(z.string()).min(2).max(5),
    itens: z.array(z.object({ id: z.string(), texto: z.string(), correta: z.number().int(), porque: Md })).min(2),
  })
  .refine((t) => t.itens.every((i) => i.correta >= 0 && i.correta < t.categorias.length), "item com categoria correta fora da lista");
export const Questao = z
  .object({
    id: z.string(),
    enunciado: z.string(),
    contexto: z.string().optional(),
    alternativas: z.array(z.object({ texto: z.string(), correta: z.boolean(), explicacao: Md })).min(2).max(5),
  })
  .refine((q) => q.alternativas.filter((a) => a.correta).length === 1, "cada questão precisa de exatamente uma alternativa correta");
export type Questao = z.infer<typeof Questao>;
export const TelaQuiz = z.object({ tipo: z.literal("quiz"), titulo: z.string(), instrucao: Md.optional(), questoes: z.array(Questao).min(1) });
export const TelaEscrita = z.object({
  tipo: z.literal("escrita"),
  titulo: z.string(),
  instrucao: Md,
  campos: z.array(z.object({ id: z.string(), rotulo: z.string(), placeholder: z.string().optional(), exemplo: z.string().optional() })).min(1),
});
export const TelaReescrita = z.object({
  tipo: z.literal("reescrita"),
  titulo: z.string(),
  contexto: Md,
  original: z.string(),
  instrucao: z.string(),
  referencia: Md,
  checklist: z.array(z.string()).min(2),
});
export const TelaCenario = z.object({ tipo: z.literal("cenario"), cenarioId: z.string() });
export const TelaAcao = z.object({ tipo: z.literal("acao"), texto: Md });
export const TelaReflexao = z.object({ tipo: z.literal("reflexao"), perguntas: z.array(z.string()).min(1), minimo: z.number().int().min(1) });
export const TelaMissao = z.object({
  tipo: z.literal("missao"),
  titulo: z.string(),
  contexto: Md,
  passos: z.array(z.string()).min(1),
  pergunta: z.string(),
  conquista: z.object({ titulo: z.string(), mensagem: z.string() }),
});

export const Tela = z.discriminatedUnion("tipo", [
  TelaTexto,
  TelaEnquete,
  TelaBomRuim,
  TelaClassificacao,
  TelaQuiz,
  TelaEscrita,
  TelaReescrita,
  TelaCenario,
  TelaAcao,
  TelaReflexao,
  TelaMissao,
]);
export type Tela = z.infer<typeof Tela>;

export const Licao = z.object({
  id: z.string(),
  numero: z.string(),
  titulo: z.string(),
  ideia: z.string().optional(),
  etapa: z.enum(["licao", "simulado", "quiz", "reflexao", "missao"]),
  duracaoMin: z.number().int().positive(),
  telas: z.array(Tela).min(1),
});
export type Licao = z.infer<typeof Licao>;

export const ConteudoModulo = z
  .object({
    moduloId: z.string(),
    licoes: z.array(Licao).min(1),
    referencias: z.array(z.string()),
  })
  .superRefine((m, ctx) => {
    const ids = new Set<string>();
    for (const l of m.licoes) {
      if (ids.has(l.id)) ctx.addIssue({ code: "custom", message: `lição repetida: ${l.id}` });
      ids.add(l.id);
      if (!l.id.startsWith(`${m.moduloId}-`)) ctx.addIssue({ code: "custom", message: `lição ${l.id} não começa com ${m.moduloId}-` });
    }
    if (m.licoes.filter((l) => l.etapa === "missao").length !== 1) ctx.addIssue({ code: "custom", message: "o módulo precisa de exatamente uma missão" });
  });
export type ConteudoModulo = z.infer<typeof ConteudoModulo>;

/* ---------- Biblioteca de Técnicas e Kit do líder ---------- */

export const Situacao = z.object({
  id: z.string(),
  rotulo: z.string(),
  palavras: z.array(z.string()).min(3),
  /** As técnicas que o "Preciso disso agora" mostra primeiro, em ordem. */
  prioridade: z.array(z.string()).min(2),
});
export type Situacao = z.infer<typeof Situacao>;

export const Tecnica = z.object({
  id: z.string(),
  nome: z.string(),
  origem: z.string(),
  moduloId: z.string(),
  licaoId: z.string(),
  resumo: Md,
  quandoUsar: z.array(Md).min(1),
  quandoEvitar: z.array(Md),
  roteiro: z.array(Md).min(3),
  exemplo: Md,
  situacoes: z.array(z.string()).min(1),
});
export type Tecnica = z.infer<typeof Tecnica>;

export const Biblioteca = z
  .object({ situacoes: z.array(Situacao).min(1), tecnicas: z.array(Tecnica).min(1) })
  .superRefine((b, ctx) => {
    const sits = new Set(b.situacoes.map((s) => s.id));
    for (const s of b.situacoes)
      for (const id of s.prioridade)
        if (!b.tecnicas.some((t) => t.id === id && t.situacoes.includes(s.id)))
          ctx.addIssue({ code: "custom", message: `Situação ${s.id} prioriza ${id}, que não está marcada para ela` });
    const vistos = new Set<string>();
    for (const t of b.tecnicas) {
      if (vistos.has(t.id)) ctx.addIssue({ code: "custom", message: `Técnica repetida: ${t.id}` });
      vistos.add(t.id);
      for (const s of t.situacoes)
        if (!sits.has(s)) ctx.addIssue({ code: "custom", message: `Técnica ${t.id} usa a situação inexistente ${s}` });
    }
  });
export type Biblioteca = z.infer<typeof Biblioteca>;

export const ItemKit = z.object({
  id: z.string(),
  titulo: z.string(),
  descricao: z.string(),
  moduloId: z.string(),
  quando: z.string(),
  modelo: Md,
});
export type ItemKit = z.infer<typeof ItemKit>;

/* ---------- Simulado final ---------- */
export const QuestaoFinal = z
  .object({
    id: z.string(),
    competencia: CompetenciaId,
    moduloId: z.string(),
    tipo: z.enum(["cenario", "conceito"]),
    enunciado: z.string(),
    contexto: z.string().optional(),
    alternativas: z.array(z.object({ texto: z.string(), correta: z.boolean(), explicacao: Md })).length(4),
  })
  .refine((q) => q.alternativas.filter((a) => a.correta).length === 1, "cada questão precisa de exatamente uma alternativa correta");
export type QuestaoFinal = z.infer<typeof QuestaoFinal>;

export const SimuladoFinal = z.object({
  titulo: z.string(),
  instrucao: z.string(),
  questoes: z.array(QuestaoFinal).min(20).max(30),
});
export type SimuladoFinal = z.infer<typeof SimuladoFinal>;
