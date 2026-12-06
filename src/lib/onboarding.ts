import type { EntradaDiario, Perfil, ResultadoDiagnostico, TentativaCenario } from "./storage/types";

export const passosOnboarding = [
  { rota: "/", nome: "Boas-vindas" },
  { rota: "/comecar/diagnostico", nome: "Diagnóstico" },
  { rota: "/comecar/contexto", nome: "Contexto" },
  { rota: "/comecar/desafio", nome: "Primeiro desafio" },
  { rota: "/comecar/carta", nome: "Carta para daqui a 90 dias" },
  { rota: "/comecar/trilha", nome: "Sua trilha" },
] as const;

export const ID_CENARIO_ONBOARDING = "onboarding-daily";

type Dados = {
  perfil: Perfil | null;
  diagnosticos: ResultadoDiagnostico[];
  tentativas: TentativaCenario[];
  diario: EntradaDiario[];
};

/** Índice (0 a 5) do primeiro passo ainda não feito; 6 quando o onboarding terminou. */
export function proximoPasso(d: Dados): number {
  if (!d.perfil) return 0;
  if (!d.diagnosticos.some((x) => x.momento === "inicio")) return 1;
  if (!d.perfil.maiorDesafio) return 2;
  if (!d.tentativas.some((t) => t.cenarioId === ID_CENARIO_ONBOARDING)) return 3;
  if (!d.diario.some((e) => e.tipo === "carta")) return 4;
  if (!d.perfil.onboardingConcluidoEm) return 5;
  return 6;
}

/** Data em que a carta pode ser reaberta: 90 dias depois do início. */
export function dataReaberturaCarta(iniciadoEm: string): Date {
  const d = new Date(iniciadoEm);
  d.setDate(d.getDate() + 90);
  return d;
}
