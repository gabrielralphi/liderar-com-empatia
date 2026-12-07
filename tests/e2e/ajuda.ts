import { expect, type Page } from "@playwright/test";

export const ESCALA = ["Quase nunca", "Raramente", "Às vezes", "Com frequência", "Quase sempre"];

/** Responde o diagnóstico com notas de 1 a 5, na ordem das perguntas. */
export async function responderDiagnostico(page: Page, notas: number[]) {
  for (const n of notas) await page.getByRole("button", { name: ESCALA[n - 1], exact: true }).click();
}

/** O onboarding completo, como uma pessoa faria, até chegar em Hoje. */
export async function fazerOnboarding(page: Page, carta = "Quero ser o líder que pergunta antes de responder e que o time procura quando discorda.") {
  await page.goto("/");
  await page.getByRole("button", { name: "Começar o diagnóstico" }).click();
  await responderDiagnostico(page, [4, 2, 2, 3, 4, 3, 4, 2, 3, 4, 3, 4]);
  await expect(page.getByRole("heading", { name: "Seu radar de liderança hoje" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  for (const nome of ["4 a 6 pessoas", "Misturado", "Híbrido", "Estamos começando", "Ter conversas difíceis", "Dar feedback"])
    await page.getByLabel(nome, { exact: true }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Começar o desafio" }).click();
  await page.getByRole("button", { name: /merece mais que 5 minutos/ }).click();
  await page.getByRole("button", { name: "Ver o que acontece" }).click();
  await page.getByRole("button", { name: /Resumir o argumento do Bruno/ }).click();
  await page.getByRole("button", { name: "Ver o desfecho" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Que líder eu quero ser daqui a 90 dias?").fill(carta);
  await page.getByRole("button", { name: "Guardar a carta" }).click();
  await page.getByRole("button", { name: "Ver minha trilha" }).click();
  await page.getByRole("button", { name: "Começar minha jornada" }).click();
  await page.waitForURL("**/hoje");
}

/**
 * Marca módulos inteiros como concluídos direto no IndexedDB, como se a pessoa tivesse feito tudo.
 * Serve para testar o que vem depois (radar do meio, Módulo 12, encerramento) sem repetir 100 telas.
 */
export async function concluirModulos(page: Page, ids: string[]) {
  await page.evaluate(async (ids) => {
    const db = await new Promise<IDBDatabase>((ok, erro) => {
      const r = indexedDB.open("liderar-com-empatia");
      r.onsuccess = () => ok(r.result);
      r.onerror = erro;
    });
    const tx = db.transaction(["progresso", "missoes"], "readwrite");
    const agora = new Date().toISOString();
    for (const m of ids) {
      for (const s of ["l1", "l2", "l3", "l4", "l5", "simulado", "quiz", "reflexao"])
        tx.objectStore("progresso").put({ licaoId: `${m}-${s}`, moduloId: m, telaAtual: 0, estado: {}, iniciadaEm: agora, concluidaEm: agora });
      tx.objectStore("missoes").put({ missaoId: `${m}-missao`, moduloId: m, passos: [true, true, true, true, true], status: "feita", feitaEm: agora });
    }
    await new Promise((ok) => (tx.oncomplete = ok));
    db.close();
  }, ids);
}

export const ONZE = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11"];
