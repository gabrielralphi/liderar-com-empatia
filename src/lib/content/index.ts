import competenciasJson from "@content/competencias.json";
import diagnosticoJson from "@content/diagnostico.json";
import modulosJson from "@content/modulos.json";
import contextoJson from "@content/contexto.json";
import cenarioOnboardingJson from "@content/cenarios/onboarding-daily.json";
import { Cenario, Competencia, Diagnostico, Modulo, OpcoesContexto } from "./schema";

// O conteúdo é validado ao ser importado. Um JSON inválido quebra o build com uma mensagem clara.
export const competencias = Competencia.array().length(6).parse(competenciasJson);
export const diagnostico = Diagnostico.parse(diagnosticoJson);
export const modulos = Modulo.array().length(12).parse(modulosJson);
export const opcoesContexto = OpcoesContexto.parse(contextoJson);
export const cenarioOnboarding = Cenario.parse(cenarioOnboardingJson);

export const nomeCompetencia = Object.fromEntries(competencias.map((c) => [c.id, c.nome])) as Record<
  Competencia["id"],
  string
>;

/* ---------- Conteúdo dos módulos (Fase 2 em diante) ---------- */
import m1Json from "@content/modulos/m1.json";
import cenarioM1Json from "@content/cenarios/m1-cenario-pr-travado.json";
import m5Json from "@content/modulos/m5.json";
import cenarioM5Json from "@content/cenarios/m5-cenario-review-bruno.json";
import { ConteudoModulo } from "./schema";

export const cenarios: Record<string, Cenario> = Object.fromEntries(
  [cenarioOnboarding, Cenario.parse(cenarioM1Json), Cenario.parse(cenarioM5Json)].map((c) => [c.id, c]),
);

export const conteudos: Record<string, ConteudoModulo> = Object.fromEntries(
  [ConteudoModulo.parse(m1Json), ConteudoModulo.parse(m5Json)].map((c) => [c.moduloId, c]),
);

// Toda tela de cenário precisa apontar para um cenário que existe.
for (const c of Object.values(conteudos))
  for (const l of c.licoes)
    for (const t of l.telas)
      if (t.tipo === "cenario" && !cenarios[t.cenarioId])
        throw new Error(`Lição ${l.id} aponta para o cenário inexistente "${t.cenarioId}"`);

export function licaoPorId(id: string) {
  for (const c of Object.values(conteudos)) {
    const i = c.licoes.findIndex((l) => l.id === id);
    if (i >= 0) return { conteudo: c, licao: c.licoes[i], indice: i };
  }
  return null;
}
