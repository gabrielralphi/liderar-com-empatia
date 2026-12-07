"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  repositorio,
  type EntradaDiario,
  type Perfil,
  type Preferencias,
  type ProgressoLicao,
  type RespostaQuestao,
  type ResultadoDiagnostico,
  type StatusMissao,
  type TentativaCenario,
} from "@/lib/storage";
import { diaLocal } from "@/lib/utils";

type Estado = {
  carregado: boolean;
  perfil: Perfil | null;
  diagnosticos: ResultadoDiagnostico[];
  tentativas: TentativaCenario[];
  diario: EntradaDiario[];
  diasAtivos: string[];
  preferencias: Preferencias;
  progresso: ProgressoLicao[];
  respostas: RespostaQuestao[];
  missoes: StatusMissao[];
};

type Acoes = {
  salvarPerfil: (p: Perfil) => Promise<void>;
  atualizarPerfil: (parcial: Partial<Perfil>) => Promise<Perfil>;
  salvarDiagnostico: (d: ResultadoDiagnostico) => Promise<void>;
  salvarTentativa: (t: TentativaCenario) => Promise<void>;
  salvarEntrada: (e: EntradaDiario) => Promise<void>;
  salvarPreferencias: (p: Preferencias) => Promise<void>;
  salvarProgresso: (p: ProgressoLicao) => Promise<void>;
  salvarResposta: (r: RespostaQuestao) => Promise<void>;
  salvarMissao: (m: StatusMissao) => Promise<void>;
  recarregar: () => Promise<void>;
};

const Ctx = createContext<(Estado & Acoes) | null>(null);

const vazio: Estado = {
  carregado: false,
  perfil: null,
  diagnosticos: [],
  tentativas: [],
  diario: [],
  diasAtivos: [],
  preferencias: { tema: "sistema" },
  progresso: [],
  respostas: [],
  missoes: [],
};

export function aplicarTema(tema: Preferencias["tema"]) {
  const raiz = document.documentElement;
  if (tema === "sistema") raiz.removeAttribute("data-theme");
  else raiz.setAttribute("data-theme", tema);
  try {
    localStorage.setItem("lce-tema", tema);
  } catch {}
}

export function LiderProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(vazio);

  const recarregar = useCallback(async () => {
    const repo = repositorio();
    const [perfil, diagnosticos, tentativas, diario, diasAtivos, preferencias, progresso, respostas, missoes] = await Promise.all([
      repo.obterPerfil(),
      repo.listarDiagnosticos(),
      repo.listarTentativas(),
      repo.listarDiario(),
      repo.listarDiasAtivos(),
      repo.obterPreferencias(),
      repo.listarProgresso(),
      repo.listarRespostas(),
      repo.listarMissoes(),
    ]);
    setEstado({ carregado: true, perfil, diagnosticos, tentativas, diario, diasAtivos, preferencias, progresso, respostas, missoes });
  }, []);

  useEffect(() => {
    // Carrega os dados do IndexedDB uma vez, ao abrir o app.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recarregar();
  }, [recarregar]);

  // Cada dia com o app aberto conta para a sequência de dias.
  useEffect(() => {
    if (!estado.carregado || !estado.perfil) return;
    const hoje = diaLocal();
    if (estado.diasAtivos.includes(hoje)) return;
    repositorio()
      .registrarDiaAtivo(hoje)
      .then(() => setEstado((e) => ({ ...e, diasAtivos: [...e.diasAtivos, hoje].sort() })));
  }, [estado.carregado, estado.perfil, estado.diasAtivos]);

  const acoes = useMemo<Acoes>(
    () => ({
      recarregar,
      salvarPerfil: async (p) => {
        await repositorio().salvarPerfil(p);
        setEstado((e) => ({ ...e, perfil: p }));
      },
      atualizarPerfil: async (parcial) => {
        const atual = (await repositorio().obterPerfil()) ?? { iniciadoEm: new Date().toISOString() };
        const novo = { ...atual, ...parcial };
        await repositorio().salvarPerfil(novo);
        setEstado((e) => ({ ...e, perfil: novo }));
        return novo;
      },
      salvarDiagnostico: async (d) => {
        await repositorio().salvarDiagnostico(d);
        setEstado((e) => ({ ...e, diagnosticos: [...e.diagnosticos.filter((x) => x.momento !== d.momento), d] }));
      },
      salvarTentativa: async (t) => {
        await repositorio().salvarTentativa(t);
        setEstado((e) => ({ ...e, tentativas: [...e.tentativas, t] }));
      },
      salvarEntrada: async (en) => {
        await repositorio().salvarEntrada(en);
        setEstado((e) => ({ ...e, diario: [en, ...e.diario.filter((x) => x.id !== en.id)] }));
      },
      salvarProgresso: async (p) => {
        setEstado((e) => ({ ...e, progresso: [...e.progresso.filter((x) => x.licaoId !== p.licaoId), p] }));
        await repositorio().salvarProgresso(p);
      },
      salvarResposta: async (r) => {
        setEstado((e) => ({ ...e, respostas: [...e.respostas.filter((x) => x.id !== r.id), r] }));
        await repositorio().salvarResposta(r);
      },
      salvarMissao: async (m) => {
        setEstado((e) => ({ ...e, missoes: [...e.missoes.filter((x) => x.missaoId !== m.missaoId), m] }));
        await repositorio().salvarMissao(m);
      },
      salvarPreferencias: async (p) => {
        // A interface muda na hora; o IndexedDB grava em seguida.
        aplicarTema(p.tema);
        setEstado((e) => ({ ...e, preferencias: p }));
        await repositorio().salvarPreferencias(p);
      },
    }),
    [recarregar],
  );

  return <Ctx.Provider value={{ ...estado, ...acoes }}>{children}</Ctx.Provider>;
}

export function useLider() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLider precisa estar dentro de <LiderProvider>");
  return v;
}

export function novoId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
