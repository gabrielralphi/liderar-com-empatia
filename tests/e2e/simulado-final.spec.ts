import { expect, test } from "@playwright/test";
import simulado from "../../content/simulado-final.json";
import { ONZE, concluirModulos, fazerOnboarding } from "./ajuda";

test.beforeEach(async ({ page }) => {
  await fazerOnboarding(page);
});

test("o encerramento fica trancado até os 11 módulos", async ({ page }) => {
  await page.goto("/encerramento/simulado");
  await expect(page.getByText("O Módulo 12 e o encerramento abrem depois dos outros 11 módulos")).toBeVisible();
});

test("simulado final completo, com relatório por competência que persiste", async ({ page }) => {
  await concluirModulos(page, ONZE);
  await page.goto("/encerramento/simulado");
  await page.getByRole("button", { name: "Começar" }).click();

  // Erra todas as de conflito e acerta o resto.
  for (const [i, q] of simulado.questoes.entries()) {
    await expect(page.getByText(`${i + 1} de ${simulado.questoes.length}`, { exact: true })).toBeVisible();
    const alvo = q.alternativas.find((a) => a.correta === (q.competencia !== "conflito"))!;
    await page.getByRole("button", { name: new RegExp(alvo.texto.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).click();
    await expect(page.getByText(q.competencia === "conflito" ? "Tentador, mas…" : "Boa escolha").first()).toBeVisible();
    await page.getByRole("button", { name: i < simulado.questoes.length - 1 ? "Próxima questão" : "Ver o relatório" }).click();
  }

  await expect(page.getByText("20 de 24")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Para reforçar" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Conflito");
  await expect(page.getByRole("link", { name: "Conversas cruciais" })).toBeVisible();

  // O relatório volta depois de recarregar, e a etapa aparece feita.
  await page.reload();
  await expect(page.getByText("20 de 24")).toBeVisible();
  await page.goto("/encerramento");
  await expect(page.getByRole("link", { name: /Simulado final/ })).toContainText("Feita");
});

test("dá para sair no meio e continuar de onde parou", async ({ page }) => {
  await concluirModulos(page, ONZE);
  await page.goto("/encerramento/simulado");
  await page.getByRole("button", { name: "Começar" }).click();
  for (let i = 0; i < 3; i++) {
    await page.locator("main div.space-y-2 > div > button").first().click();
    await page.getByRole("button", { name: "Próxima questão" }).click();
  }
  await page.reload();
  await expect(page.getByRole("button", { name: "Continuar da questão 4" })).toBeVisible();
});
