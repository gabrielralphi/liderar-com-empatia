import { expect, test } from "@playwright/test";
import { fazerOnboarding } from "./ajuda";

test("onboarding completo leva a Hoje e fica salvo", async ({ page }) => {
  await fazerOnboarding(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Bom dia|Boa tarde|Boa noite/);
  await expect(page.getByText("Próximo passo")).toBeVisible();
  await expect(page.getByText(/Fechada até/)).toBeVisible();

  // Depois de recarregar, continua em Hoje: o onboarding não volta.
  await page.reload();
  await expect(page.getByText("Próximo passo")).toBeVisible();
  await page.goto("/");
  await page.waitForURL("**/hoje");
});

test("sem onboarding, a área do curso manda de volta para o começo", async ({ page }) => {
  await page.goto("/hoje");
  await page.waitForURL((u) => u.pathname === "/");
  await expect(page.getByRole("button", { name: "Começar o diagnóstico" })).toBeVisible();
});

test("a trilha recomendada coloca o Módulo 1 primeiro e o 12 por último", async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/trilha");
  const itens = page.locator("main ol > li");
  await expect(itens).toHaveCount(12);
  await expect(itens.first()).toContainText("Módulo 1 ·");
  await expect(itens.last()).toContainText("Módulo 12 ·");
  await expect(itens.last()).toContainText("liberado depois dos outros módulos");
});
