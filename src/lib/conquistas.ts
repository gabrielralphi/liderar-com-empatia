import type { Cenario, ConteudoModulo } from "./content/schema";
import type { EntradaDiario, Perfil, ProgressoLicao, RespostaQuestao, ResultadoDiagnostico, StatusMissao, TentativaCenario } from "./storage/types";
import { MODULOS_PARA_RADAR_DO_MEIO, modulosConcluidos } from "./progresso";
import { melhorSequencia } from "./sequencia";

export type Conquista = {
  id: string;
  titulo: string;
  descricao: string;
  tipo: "marco" | "missao";
  conquistada: boolean;
  /** ISO, quando se sabe. */
  em?: string;
};

export type EstadoLider = {
  perfil: Perfil | null;
  diagnosticos: ResultadoDiagnostico[];
  tentativas: TentativaCenario[];
  diario: EntradaDiario[];
  diasAtivos: string[];
  progresso: ProgressoLicao[];
  respostas: RespostaQuestao[];
  missoes: StatusMissao[];
};

/** Marcos do curso, na ordem em que costumam acontecer, mais uma conquista por missão feita. */
export function calcularConquistas(e: EstadoLider, conteudos: Record<string, ConteudoModulo>, cenarios: Record<string, Cenario>): Conquista[] {
  const feitos = modulosConcluidos(conteudos, e.progresso, e.missoes);
  const total = Object.keys(conteudos).length;
  const seq = melhorSequencia(e.diasAtivos);
  const notas = e.diario.filter((d) => d.tipo !== "carta").length;

  const tomFinal = (t: TentativaCenario) => {
    const no = cenarios[t.cenarioId]?.nodes[t.finalId];
    return no?.type === "ending" ? no.tone : undefined;
  };
  const tentativasDeModulo = e.tentativas.filter((t) => cenarios[t.cenarioId]?.moduleId);
  const bomFinal = tentativasDeModulo.filter((t) => tomFinal(t) === "bom").sort((a, b) => a.feitaEm.localeCompare(b.feitaEm))[0];
  const finaisPorCenario = new Map<string, Set<string>>();
  for (const t of tentativasDeModulo) finaisPorCenario.set(t.cenarioId, (finaisPorCenario.get(t.cenarioId) ?? new Set()).add(t.finalId));
  const explorou = [...finaisPorCenario.entries()].some(([id, finais]) => {
    const n = Object.values(cenarios[id].nodes).filter((x) => x.type === "ending").length;
    return finais.size >= Math.min(3, n);
  });

  const quizPerfeito = Object.values(conteudos).some((c) => {
    const quiz = c.licoes.find((l) => l.etapa === "quiz");
    const tela = quiz?.telas.find((t) => t.tipo === "quiz");
    if (!quiz || !tela || tela.tipo !== "quiz") return false;
    return tela.questoes.every((q) => e.respostas.some((r) => r.contexto === quiz.id && r.questaoId === q.id && r.correta));
  });

  const meio = e.diagnosticos.find((d) => d.momento === "meio");

  const marcos: Conquista[] = [
    { id: "comecou", titulo: "Primeiro passo", descricao: "Fez o diagnóstico, montou a trilha e escreveu a carta para você mesmo.", tipo: "marco", conquistada: Boolean(e.perfil?.onboardingConcluidoEm), em: e.perfil?.onboardingConcluidoEm },
    { id: "primeiro-modulo", titulo: "Primeiro módulo concluído", descricao: "Lições, simulado, quiz, reflexão e missão: um módulo inteiro.", tipo: "marco", conquistada: feitos.length >= 1 },
    { id: "bom-final", titulo: "Bom desfecho", descricao: "Chegou ao melhor final de um simulado.", tipo: "marco", conquistada: Boolean(bomFinal), em: bomFinal?.feitaEm },
    { id: "explorou", titulo: "Explorou outros caminhos", descricao: "Refez um simulado até ver três finais diferentes.", tipo: "marco", conquistada: explorou },
    { id: "quiz-perfeito", titulo: "Quiz sem erro", descricao: "Acertou todas as questões do quiz de um módulo.", tipo: "marco", conquistada: quizPerfeito },
    { id: "sequencia-5", titulo: "Cinco dias seguidos", descricao: "Abriu o curso em cinco dias úteis seguidos.", tipo: "marco", conquistada: seq >= 5 },
    { id: "diario-10", titulo: "Diário vivo", descricao: "Dez reflexões, aprendizados e notas no diário.", tipo: "marco", conquistada: notas >= 10 },
    { id: "meio-do-caminho", titulo: "Meio do caminho", descricao: `${MODULOS_PARA_RADAR_DO_MEIO} módulos concluídos.`, tipo: "marco", conquistada: feitos.length >= MODULOS_PARA_RADAR_DO_MEIO },
    { id: "radar-do-meio", titulo: "Radar do meio", descricao: "Refez o diagnóstico no meio do curso e comparou com o início.", tipo: "marco", conquistada: Boolean(meio), em: meio?.feitoEm },
    { id: "sequencia-15", titulo: "Quinze dias seguidos", descricao: "Abriu o curso em quinze dias úteis seguidos. Já é hábito.", tipo: "marco", conquistada: seq >= 15 },
    { id: "todos-modulos", titulo: "Os 12 módulos", descricao: "Concluiu todos os módulos do curso.", tipo: "marco", conquistada: feitos.length >= total },
    { id: "curso-concluido", titulo: "Curso concluído", descricao: "Simulado final, diagnóstico final, plano 30-60-90 e certificado.", tipo: "marco", conquistada: Boolean(e.perfil?.cursoConcluidoEm), em: e.perfil?.cursoConcluidoEm },
  ];

  const dasMissoes: Conquista[] = [];
  for (const c of Object.values(conteudos))
    for (const l of c.licoes)
      for (const t of l.telas)
        if (t.tipo === "missao") {
          const st = e.missoes.find((m) => m.missaoId === l.id);
          if (st?.status === "feita")
            dasMissoes.push({ id: l.id, titulo: t.conquista.titulo, descricao: t.conquista.mensagem, tipo: "missao", conquistada: true, em: st.feitaEm });
        }
  dasMissoes.sort((a, b) => (a.em ?? "").localeCompare(b.em ?? ""));
  return [...marcos, ...dasMissoes];
}
