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
import m10Json from "@content/modulos/m10.json";
import cenarioM10Json from "@content/cenarios/m10-cenario-commits-por-dev.json";
import m11Json from "@content/modulos/m11.json";
import cenarioM11Json from "@content/cenarios/m11-cenario-agentes.json";
import m12Json from "@content/modulos/m12.json";
import cenarioM12Json from "@content/cenarios/m12-cenario-time-novo.json";
import { ConteudoModulo } from "./schema";

// Para incluir um módulo novo: importe os dois JSON acima e acrescente nas listas abaixo.
const cenariosJson = [cenarioM1Json, cenarioM2Json, cenarioM3Json, cenarioM5Json, cenarioM4Json, cenarioM6Json, cenarioM7Json, cenarioM8Json, cenarioM9Json, cenarioM10Json, cenarioM11Json, cenarioM12Json];
const conteudosJson = [m1Json, m2Json, m3Json, m5Json, m4Json, m6Json, m7Json, m8Json, m9Json, m10Json, m11Json, m12Json];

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

/* ---------- Biblioteca de Técnicas e Kit do líder ---------- */
import bibliotecaJson from "@content/tecnicas.json";
import kitJson from "@content/kit.json";
import { Biblioteca, ItemKit } from "./schema";

export const biblioteca = Biblioteca.parse(bibliotecaJson);
export const kit = ItemKit.array().min(1).parse(kitJson);
export const tecnicaPorId = Object.fromEntries(biblioteca.tecnicas.map((t) => [t.id, t]));

// Toda técnica aponta para uma lição que existe, e toda técnica citada num cenário tem um card.
for (const t of biblioteca.tecnicas) {
  const achado = licaoPorId(t.licaoId);
  if (!achado || achado.conteudo.moduloId !== t.moduloId)
    throw new Error(`Técnica ${t.id} aponta para a lição inexistente ${t.moduloId}/${t.licaoId}`);
}
for (const c of Object.values(cenarios))
  for (const id of c.techniques)
    if (!tecnicaPorId[id]) throw new Error(`Cenário ${c.id} cita a técnica ${id}, que não está na Biblioteca`);
for (const k of kit)
  if (!conteudos[k.moduloId]) throw new Error(`Modelo ${k.id} aponta para o módulo inexistente ${k.moduloId}`);

/* ---------- Simulado final ---------- */
import simuladoFinalJson from "@content/simulado-final.json";
import { SimuladoFinal } from "./schema";

export const simuladoFinal = SimuladoFinal.parse(simuladoFinalJson);
for (const q of simuladoFinal.questoes)
  if (!conteudos[q.moduloId]) throw new Error(`Questão ${q.id} do simulado final aponta para o módulo inexistente ${q.moduloId}`);
