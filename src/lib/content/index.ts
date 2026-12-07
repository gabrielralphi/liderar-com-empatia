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
