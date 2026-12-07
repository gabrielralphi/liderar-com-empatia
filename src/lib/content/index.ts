/**
 * O conteúdo do curso, pronto para usar no navegador e no servidor.
 *
 * Aqui os JSON só são tipados, sem validação, para o Zod não ir para o navegador.
 * A validação completa fica em `validar.ts`, que roda no servidor: no build (pelo layout raiz) e nos testes.
 * Um JSON fora do formato quebra o build com uma mensagem clara.
 */
import competenciasJson from "@content/competencias.json";
import diagnosticoJson from "@content/diagnostico.json";
import modulosJson from "@content/modulos.json";
import contextoJson from "@content/contexto.json";
import cenarioOnboardingJson from "@content/cenarios/onboarding-daily.json";
import bibliotecaJson from "@content/tecnicas.json";
import kitJson from "@content/kit.json";
import simuladoFinalJson from "@content/simulado-final.json";

import m1Json from "@content/modulos/m1.json";
import m2Json from "@content/modulos/m2.json";
import m3Json from "@content/modulos/m3.json";
import m4Json from "@content/modulos/m4.json";
import m5Json from "@content/modulos/m5.json";
import m6Json from "@content/modulos/m6.json";
import m7Json from "@content/modulos/m7.json";
import m8Json from "@content/modulos/m8.json";
import m9Json from "@content/modulos/m9.json";
import m10Json from "@content/modulos/m10.json";
import m11Json from "@content/modulos/m11.json";
import m12Json from "@content/modulos/m12.json";
import cenarioM1Json from "@content/cenarios/m1-cenario-pr-travado.json";
import cenarioM2Json from "@content/cenarios/m2-cenario-reorganizacao.json";
import cenarioM3Json from "@content/cenarios/m3-cenario-retro-renata.json";
import cenarioM4Json from "@content/cenarios/m4-cenario-1-1-caio.json";
import cenarioM5Json from "@content/cenarios/m5-cenario-review-bruno.json";
import cenarioM6Json from "@content/cenarios/m6-cenario-incidente-sexta.json";
import cenarioM7Json from "@content/cenarios/m7-cenario-migracao-leticia.json";
import cenarioM8Json from "@content/cenarios/m8-cenario-tres-sprints.json";
import cenarioM9Json from "@content/cenarios/m9-cenario-thiago-limite.json";
import cenarioM10Json from "@content/cenarios/m10-cenario-commits-por-dev.json";
import cenarioM11Json from "@content/cenarios/m11-cenario-agentes.json";
import cenarioM12Json from "@content/cenarios/m12-cenario-time-novo.json";

import type {
  Biblioteca,
  Cenario,
  Competencia,
  ConteudoModulo,
  Diagnostico,
  ItemKit,
  Modulo,
  OpcoesContexto,
  SimuladoFinal,
  Tecnica,
} from "./schema";
import type { EstruturaModulo } from "../progresso";

// Para incluir um módulo novo: importe os dois JSON acima e acrescente nas listas abaixo.
export const fontes = {
  competencias: competenciasJson as unknown,
  diagnostico: diagnosticoJson as unknown,
  modulos: modulosJson as unknown,
  contexto: contextoJson as unknown,
  cenarioOnboarding: cenarioOnboardingJson as unknown,
  cenarios: [cenarioM1Json, cenarioM2Json, cenarioM3Json, cenarioM4Json, cenarioM5Json, cenarioM6Json, cenarioM7Json, cenarioM8Json, cenarioM9Json, cenarioM10Json, cenarioM11Json, cenarioM12Json] as unknown[],
  conteudos: [m1Json, m2Json, m3Json, m4Json, m5Json, m6Json, m7Json, m8Json, m9Json, m10Json, m11Json, m12Json] as unknown[],
  biblioteca: bibliotecaJson as unknown,
  kit: kitJson as unknown,
  simuladoFinal: simuladoFinalJson as unknown,
};

export const competencias = fontes.competencias as Competencia[];
export const diagnostico = fontes.diagnostico as Diagnostico;
export const modulos = fontes.modulos as Modulo[];
export const opcoesContexto = fontes.contexto as OpcoesContexto;
export const cenarioOnboarding = fontes.cenarioOnboarding as Cenario;

export const nomeCompetencia = Object.fromEntries(competencias.map((c) => [c.id, c.nome])) as Record<Competencia["id"], string>;

export const cenarios: Record<string, Cenario> = Object.fromEntries(
  [cenarioOnboarding, ...(fontes.cenarios as Cenario[])].map((c) => [c.id, c]),
);

export const conteudos: Record<string, ConteudoModulo> = Object.fromEntries(
  (fontes.conteudos as ConteudoModulo[]).map((c) => [c.moduloId, c]),
);

export function licaoPorId(id: string) {
  for (const c of Object.values(conteudos)) {
    const i = c.licoes.findIndex((l) => l.id === id);
    if (i >= 0) return { conteudo: c, licao: c.licoes[i], indice: i };
  }
  return null;
}

/** Só ids e etapas das lições de cada módulo, para passar do servidor a componentes do navegador. */
export function estruturaDosModulos(): Record<string, EstruturaModulo> {
  return Object.fromEntries(
    Object.values(conteudos).map((c) => [c.moduloId, { moduloId: c.moduloId, licoes: c.licoes.map(({ id, etapa }) => ({ id, etapa })) }]),
  );
}

/* ---------- Biblioteca de Técnicas, Kit do líder e simulado final ---------- */
export const biblioteca = fontes.biblioteca as Biblioteca;
export const kit = fontes.kit as ItemKit[];
export const tecnicaPorId: Record<string, Tecnica> = Object.fromEntries(biblioteca.tecnicas.map((t) => [t.id, t]));
export const simuladoFinal = fontes.simuladoFinal as SimuladoFinal;
