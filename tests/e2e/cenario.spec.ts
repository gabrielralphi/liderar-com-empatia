import { expect, test, type Page } from "@playwright/test";
import cenarioJson from "../../content/cenarios/m5-cenario-review-bruno.json";
import { Cenario } from "../../src/lib/content/schema";
import { estadoDoCenario, type Caminho } from "../../src/lib/cenario";
import { fazerOnboarding } from "./ajuda";

const cenario = Cenario.parse(cenarioJson);

/** Todos os caminhos possíveis do cenário, com o final a que cada um leva. */
function caminhos(): { caminho: Caminho; finalId: string; tom: string }[] {
  const saida: { caminho: Caminho; finalId: string; tom: string }[] = [];
  const andar = (caminho: Caminho) => {
    const e = estadoDoCenario(cenario, caminho);
    if (e.tipo === "final") return void saida.push({ caminho, finalId: e.noId, tom: e.no.tone });
    for (const c of e.no.choices) andar([...caminho, { noId: e.noId, escolhaId: c.id }]);
  };
  andar([]);
  return saida;
}

async function jogar(page: Page, caminho: Caminho) {
  for (const passo of caminho) {
    const no = cenario.nodes[passo.noId];
    if (no.type !== "decision") throw new Error("esperava decisão");
    const escolha = no.choices.find((c) => c.id === passo.escolhaId)!;
    await page.getByRole("button", { name: escolha.text, exact: true }).click();
    await expect(page.getByText(escolha.feedback.title, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: escolha.next ? "Ver o que acontece" : "Ver o desfecho" }).click();
  }
}

const todos = caminhos();
const bom = todos.find((c) => c.tom === "bom")!;
const ruim = todos.find((c) => c.tom === "ruim")!;

test.beforeEach(async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/trilha/m5/m5-simulado");
});

test("um caminho cuidadoso chega ao melhor final", async ({ page }) => {
  await jogar(page, bom.caminho);
  const final = cenario.nodes[bom.finalId];
  if (final.type !== "ending") throw new Error("esperava final");
  await expect(page.getByRole("heading", { name: final.title })).toBeVisible();
  await expect(page.getByText("Para levar")).toBeVisible();
});

test("escolhas tentadoras levam a outro final, e a tentativa fica registrada", async ({ page }) => {
  await jogar(page, ruim.caminho);
  const final = cenario.nodes[ruim.finalId];
  if (final.type !== "ending") throw new Error("esperava final");
  await expect(page.getByRole("heading", { name: final.title })).toBeVisible();
  expect(ruim.finalId).not.toBe(bom.finalId);

  // A tentativa conta para as conquistas e sobrevive ao recarregar.
  // Espera a gravação no IndexedDB terminar antes de sair da página.
  await expect.poll(() => page.evaluate(contarTentativas)).toBeGreaterThan(0);
  await page.goto("/progresso");
  await expect(page.locator("main")).toContainText("Técnicas praticadas");
  await expect(page.getByRole("link", { name: "SBI (e SBII)" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "SBI (e SBII)" })).toBeVisible();
});

function contarTentativas() {
  return new Promise<number>((ok) => {
    const req = indexedDB.open("liderar-com-empatia");
    req.onsuccess = () => {
      const c = req.result.transaction("tentativas").objectStore("tentativas").count();
      c.onsuccess = () => ok(c.result);
      c.onerror = () => ok(0);
    };
    req.onerror = () => ok(0);
  });
}
