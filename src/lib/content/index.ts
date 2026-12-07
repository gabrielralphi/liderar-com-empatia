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
import m2Json from "@content/modulos/m2.json";
import m3Json from "@content/modulos/m3.json";
import m5Json from "@content/modulos/m5.json";
import cenarioM1Json from "@content/cenarios/m1-cenario-pr-travado.json";
import cenarioM2Json from "@content/cenarios/m2-cenario-reorganizacao.json";
import cenarioM3Json from "@content/cenarios/m3-cenario-retro-renata.json";
import cenarioM5Json from "@content/cenarios/m5-cenario-review-bruno.json";
import m4Json from "@content/modulos/m4.json";
import cenarioM4Json from "@content/cenarios/m4-cenario-1-1-caio.json";
import m6Json from "@content/modulos/m6.json";
import cenarioM6Json from "@content/cenarios/m6-cenario-incidente-sexta.json";
import m7Json from "@content/modulos/m7.json";
import cenarioM7Json from "@content/cenarios/m7-cenario-migracao-leticia.json";
import m8Json from "@content/modulos/m8.json";
import cenarioM8Json from "@content/cenarios/m8-cenario-tres-sprints.json";
import m9Json from "@content/modulos/m9.json";
import cenarioM9Json from "@content/cenarios/m9-cenario-thiago-limite.json";
import { ConteudoModulo } from "./schema";

// Para incluir um módulo novo: importe os dois JSON acima e acrescente nas listas abaixo.
const cenariosJson = [cenarioM1Json, cenarioM2Json, cenarioM3Json, cenarioM5Json, cenarioM4Json, cenarioM6Json, cenarioM7Json, cenarioM8Json, cenarioM9Json];
const conteudosJson = [m1Json, m2Json, m3Json, m5Json, m4Json, m6Json, m7Json, m8Json, m9Json];

export const cenarios: Record<string, Cenario> = Object.fromEntries(
  [cenarioOnboarding, ...cenariosJson.map((c) => Cenario.parse(c))].map((c) => [c.id, c]),
);

export const conteudos: Record<string, ConteudoModulo> = Object.fromEntries(
  conteudosJson.map((m) => ConteudoModulo.parse(m)).map((c) => [c.moduloId, c]),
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
