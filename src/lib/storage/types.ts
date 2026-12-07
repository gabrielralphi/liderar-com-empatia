import type { CompetenciaId } from "../content/schema";
import type { Caminho } from "../cenario";

export const VERSAO_ESQUEMA = 2;

export type Perfil = {
  tamanhoTime?: string;
  senioridade?: string;
  modalidade?: string;
  agentesIA?: string;
  maiorMedo?: string;
  maiorDesafio?: string;
  nomeCertificado?: string;
  iniciadoEm: string; // ISO
  onboardingConcluidoEm?: string; // ISO
  /** Quando o certificado foi emitido pela primeira vez. */
  cursoConcluidoEm?: string; // ISO
  trilha?: { moduloId: string; motivo: string | null }[];
};

export type MomentoDiagnostico = "inicio" | "meio" | "fim";
export type ResultadoDiagnostico = {
  momento: MomentoDiagnostico;
  respostas: Record<string, number>;
  notas: Record<CompetenciaId, number>;
  feitoEm: string;
};

export type TentativaCenario = {
  id: string;
  cenarioId: string;
  caminho: Caminho;
  finalId: string;
  feitaEm: string;
};

export type TipoEntrada = "reflexao" | "missao" | "carta" | "plano-30-60-90" | "livre";
export type EntradaDiario = {
  id: string;
  tipo: TipoEntrada;
  moduloId?: string;
  pergunta?: string;
  texto: string;
  /** Campos estruturados, para entradas editadas por formulário (como o plano 30-60-90). */
  dados?: Record<string, string>;
  criadaEm: string;
  editadaEm: string;
};

export type ProgressoLicao = {
  licaoId: string;
  moduloId: string;
  telaAtual: number;
  /** Respostas das telas interativas, por índice da tela, para retomar de onde parou. */
  estado: Record<number, unknown>;
  iniciadaEm: string;
  concluidaEm?: string;
};

export type RespostaQuestao = {
  id: string; // `${contexto}:${questaoId}`
  questaoId: string;
  contexto: string; // id da lição ou "simulado-final"
  alternativa: number;
  correta: boolean;
  respondidaEm: string;
};

export type StatusMissao = {
  missaoId: string;
  moduloId: string;
  passos: boolean[];
  status: "aberta" | "feita" | "adiada";
  aprendizado?: string;
  motivoAdiamento?: string;
  feitaEm?: string;
};

export type Preferencias = { tema: "sistema" | "claro" | "escuro" };

export type Backup = {
  app: "liderar-com-empatia";
  versao: number;
  exportadoEm: string;
  perfil: Perfil | null;
  diagnosticos: ResultadoDiagnostico[];
  tentativas: TentativaCenario[];
  diario: EntradaDiario[];
  diasAtivos: string[];
  preferencias: Preferencias;
  progresso?: ProgressoLicao[];
  respostas?: RespostaQuestao[];
  missoes?: StatusMissao[];
};

/**
 * A única porta de entrada para os dados do líder. Na v1 a implementação usa IndexedDB;
 * trocar por um backend é escrever outra implementação desta interface.
 */
export interface Repositorio {
  obterPerfil(): Promise<Perfil | null>;
  salvarPerfil(p: Perfil): Promise<void>;

  listarDiagnosticos(): Promise<ResultadoDiagnostico[]>;
  salvarDiagnostico(d: ResultadoDiagnostico): Promise<void>;

  listarTentativas(cenarioId?: string): Promise<TentativaCenario[]>;
  salvarTentativa(t: TentativaCenario): Promise<void>;

  listarDiario(): Promise<EntradaDiario[]>;
  salvarEntrada(e: EntradaDiario): Promise<void>;

  registrarDiaAtivo(dia: string): Promise<void>;
  listarDiasAtivos(): Promise<string[]>;

  listarProgresso(): Promise<ProgressoLicao[]>;
  salvarProgresso(p: ProgressoLicao): Promise<void>;

  listarRespostas(): Promise<RespostaQuestao[]>;
  salvarResposta(r: RespostaQuestao): Promise<void>;

  listarMissoes(): Promise<StatusMissao[]>;
  salvarMissao(m: StatusMissao): Promise<void>;

  obterPreferencias(): Promise<Preferencias>;
  salvarPreferencias(p: Preferencias): Promise<void>;

  exportar(): Promise<Backup>;
  importar(b: Backup): Promise<void>;
  apagarTudo(): Promise<void>;
}
