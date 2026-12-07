import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { RepositorioIndexedDB } from "@/lib/storage/indexeddb";

let n = 0;
let repo: RepositorioIndexedDB;
beforeEach(() => {
  repo = new RepositorioIndexedDB(`teste-${n++}`);
});

const notas = { escuta: 50, feedback: 25, delegacao: 75, conflito: 0, seguranca: 100, energia: 50 };

describe("persistência em IndexedDB", () => {
  it("começa vazia, com tema do sistema", async () => {
    expect(await repo.obterPerfil()).toBeNull();
    expect(await repo.listarDiagnosticos()).toEqual([]);
    expect(await repo.obterPreferencias()).toEqual({ tema: "sistema" });
  });

  it("guarda e devolve o perfil", async () => {
    await repo.salvarPerfil({ iniciadoEm: "2026-12-06T12:00:00Z", maiorDesafio: "feedback" });
    expect(await repo.obterPerfil()).toEqual({ iniciadoEm: "2026-12-06T12:00:00Z", maiorDesafio: "feedback" });
  });

  it("guarda um diagnóstico por momento, na ordem início, meio, fim", async () => {
    await repo.salvarDiagnostico({ momento: "fim", respostas: {}, notas, feitoEm: "c" });
    await repo.salvarDiagnostico({ momento: "inicio", respostas: {}, notas, feitoEm: "a" });
    await repo.salvarDiagnostico({ momento: "inicio", respostas: { x: 1 }, notas, feitoEm: "b" });
    const lista = await repo.listarDiagnosticos();
    expect(lista.map((d) => d.momento)).toEqual(["inicio", "fim"]);
    expect(lista[0].feitoEm).toBe("b");
  });

  it("filtra tentativas por cenário", async () => {
    await repo.salvarTentativa({ id: "1", cenarioId: "a", caminho: [], finalId: "f", feitaEm: "1" });
    await repo.salvarTentativa({ id: "2", cenarioId: "b", caminho: [], finalId: "f", feitaEm: "2" });
    expect((await repo.listarTentativas("a")).map((t) => t.id)).toEqual(["1"]);
    expect(await repo.listarTentativas()).toHaveLength(2);
  });

  it("não duplica dias ativos", async () => {
    await repo.registrarDiaAtivo("2026-12-06");
    await repo.registrarDiaAtivo("2026-12-06");
    await repo.registrarDiaAtivo("2026-12-05");
    expect(await repo.listarDiasAtivos()).toEqual(["2026-12-05", "2026-12-06"]);
  });

  it("exporta e importa um backup sem perder nada", async () => {
    await repo.salvarPerfil({ iniciadoEm: "2026-12-06T12:00:00Z" });
    await repo.salvarDiagnostico({ momento: "inicio", respostas: { "esc-1": 4 }, notas, feitoEm: "a" });
    await repo.salvarEntrada({ id: "c", tipo: "carta", texto: "Quero ouvir mais.", criadaEm: "a", editadaEm: "a" });
    await repo.registrarDiaAtivo("2026-12-06");
    await repo.salvarPreferencias({ tema: "escuro" });
    const backup = await repo.exportar();

    const outro = new RepositorioIndexedDB(`teste-${n++}`);
    await outro.importar(JSON.parse(JSON.stringify(backup)));
    const copia = await outro.exportar();
    expect({ ...copia, exportadoEm: "" }).toEqual({ ...backup, exportadoEm: "" });
  });

  it("recusa arquivo que não é backup do app", async () => {
    await expect(repo.importar({ app: "outro" } as never)).rejects.toThrow("não é um backup");
  });

  it("apaga tudo", async () => {
    await repo.salvarPerfil({ iniciadoEm: "x" });
    await repo.salvarEntrada({ id: "c", tipo: "livre", texto: "t", criadaEm: "a", editadaEm: "a" });
    await repo.apagarTudo();
    expect(await repo.obterPerfil()).toBeNull();
    expect(await repo.listarDiario()).toEqual([]);
  });
});

describe("migração do esquema", () => {
  it("abre um banco da versão 1 e cria as lojas novas sem perder dados", async () => {
    const { openDB } = await import("idb");
    const nome = `teste-migracao-${n++}`;
    const v1 = await openDB(nome, 1, {
      upgrade(db) {
        db.createObjectStore("meta");
        db.createObjectStore("diagnosticos", { keyPath: "momento" });
        const t = db.createObjectStore("tentativas", { keyPath: "id" });
        t.createIndex("porCenario", "cenarioId");
        db.createObjectStore("diario", { keyPath: "id" });
        db.createObjectStore("dias");
      },
    });
    await v1.put("meta", { iniciadoEm: "x" }, "perfil");
    v1.close();

    const repo2 = new RepositorioIndexedDB(nome);
    expect(await repo2.obterPerfil()).toEqual({ iniciadoEm: "x" });
    await repo2.salvarProgresso({ licaoId: "m1-l1", moduloId: "m1", telaAtual: 2, estado: { 0: { escolha: 1 } }, iniciadaEm: "a" });
    expect((await repo2.listarProgresso())[0].estado).toEqual({ 0: { escolha: 1 } });
  });

  it("o backup inclui progresso, respostas e missões", async () => {
    await repo.salvarProgresso({ licaoId: "m1-l1", moduloId: "m1", telaAtual: 1, estado: {}, iniciadaEm: "a" });
    await repo.salvarResposta({ id: "m1-quiz:q1", questaoId: "q1", contexto: "m1-quiz", alternativa: 1, correta: true, respondidaEm: "a" });
    await repo.salvarMissao({ missaoId: "m1-missao", moduloId: "m1", passos: [true, false], status: "aberta" });
    const outro = new RepositorioIndexedDB(`teste-${n++}`);
    await outro.importar(JSON.parse(JSON.stringify(await repo.exportar())));
    expect(await outro.listarProgresso()).toHaveLength(1);
    expect(await outro.listarRespostas()).toHaveLength(1);
    expect((await outro.listarMissoes())[0].passos).toEqual([true, false]);
  });
});
