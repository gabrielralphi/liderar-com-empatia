import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import {
  VERSAO_ESQUEMA,
  type Backup,
  type EntradaDiario,
  type Perfil,
  type Preferencias,
  type Repositorio,
  type ResultadoDiagnostico,
  type TentativaCenario,
} from "./types";

interface Esquema extends DBSchema {
  meta: { key: string; value: unknown };
  diagnosticos: { key: string; value: ResultadoDiagnostico };
  tentativas: { key: string; value: TentativaCenario; indexes: { porCenario: string } };
  diario: { key: string; value: EntradaDiario };
  dias: { key: string; value: string };
}

const PREFS_PADRAO: Preferencias = { tema: "sistema" };

export class RepositorioIndexedDB implements Repositorio {
  private db: Promise<IDBPDatabase<Esquema>>;

  constructor(nome = "liderar-com-empatia") {
    this.db = openDB<Esquema>(nome, VERSAO_ESQUEMA, {
      upgrade(db, versaoAntiga) {
        // Migrações futuras entram aqui, uma por versão.
        if (versaoAntiga < 1) {
          db.createObjectStore("meta");
          db.createObjectStore("diagnosticos", { keyPath: "momento" });
          const t = db.createObjectStore("tentativas", { keyPath: "id" });
          t.createIndex("porCenario", "cenarioId");
          db.createObjectStore("diario", { keyPath: "id" });
          db.createObjectStore("dias");
        }
      },
    });
  }

  async obterPerfil() {
    return ((await (await this.db).get("meta", "perfil")) as Perfil | undefined) ?? null;
  }
  async salvarPerfil(p: Perfil) {
    await (await this.db).put("meta", p, "perfil");
  }

  async listarDiagnosticos() {
    const ordem = { inicio: 0, meio: 1, fim: 2 };
    return (await (await this.db).getAll("diagnosticos")).sort((a, b) => ordem[a.momento] - ordem[b.momento]);
  }
  async salvarDiagnostico(d: ResultadoDiagnostico) {
    await (await this.db).put("diagnosticos", d);
  }

  async listarTentativas(cenarioId?: string) {
    const db = await this.db;
    const lista = cenarioId ? await db.getAllFromIndex("tentativas", "porCenario", cenarioId) : await db.getAll("tentativas");
    return lista.sort((a, b) => a.feitaEm.localeCompare(b.feitaEm));
  }
  async salvarTentativa(t: TentativaCenario) {
    await (await this.db).put("tentativas", t);
  }

  async listarDiario() {
    return (await (await this.db).getAll("diario")).sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
  }
  async salvarEntrada(e: EntradaDiario) {
    await (await this.db).put("diario", e);
  }

  async registrarDiaAtivo(dia: string) {
    await (await this.db).put("dias", dia, dia);
  }
  async listarDiasAtivos() {
    return (await (await this.db).getAllKeys("dias")).sort();
  }

  async obterPreferencias() {
    return ((await (await this.db).get("meta", "preferencias")) as Preferencias | undefined) ?? PREFS_PADRAO;
  }
  async salvarPreferencias(p: Preferencias) {
    await (await this.db).put("meta", p, "preferencias");
  }

  async exportar(): Promise<Backup> {
    return {
      app: "liderar-com-empatia",
      versao: VERSAO_ESQUEMA,
      exportadoEm: new Date().toISOString(),
      perfil: await this.obterPerfil(),
      diagnosticos: await this.listarDiagnosticos(),
      tentativas: await this.listarTentativas(),
      diario: await this.listarDiario(),
      diasAtivos: await this.listarDiasAtivos(),
      preferencias: await this.obterPreferencias(),
    };
  }

  async importar(b: Backup) {
    if (b.app !== "liderar-com-empatia") throw new Error("Este arquivo não é um backup do Liderar com Empatia.");
    if (b.versao > VERSAO_ESQUEMA) throw new Error("Este backup é de uma versão mais nova do app.");
    await this.apagarTudo();
    const db = await this.db;
    const tx = db.transaction(["meta", "diagnosticos", "tentativas", "diario", "dias"], "readwrite");
    if (b.perfil) await tx.objectStore("meta").put(b.perfil, "perfil");
    await tx.objectStore("meta").put(b.preferencias ?? PREFS_PADRAO, "preferencias");
    for (const d of b.diagnosticos) await tx.objectStore("diagnosticos").put(d);
    for (const t of b.tentativas) await tx.objectStore("tentativas").put(t);
    for (const e of b.diario) await tx.objectStore("diario").put(e);
    for (const dia of b.diasAtivos) await tx.objectStore("dias").put(dia, dia);
    await tx.done;
  }

  async apagarTudo() {
    const db = await this.db;
    const tx = db.transaction(["meta", "diagnosticos", "tentativas", "diario", "dias"], "readwrite");
    await Promise.all([
      tx.objectStore("meta").clear(),
      tx.objectStore("diagnosticos").clear(),
      tx.objectStore("tentativas").clear(),
      tx.objectStore("diario").clear(),
      tx.objectStore("dias").clear(),
    ]);
    await tx.done;
  }
}
