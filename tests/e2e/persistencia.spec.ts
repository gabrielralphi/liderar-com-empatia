import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { fazerOnboarding } from "./ajuda";

test("uma lição pela metade retoma na mesma tela", async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/trilha/m1/m1-l1");
  await expect(page.getByRole("progressbar", { name: "Tela 1 de 7" })).toBeVisible();
  // Tela 1 é uma enquete: escolhe uma opção e segue. Tela 2 é texto.
  await page.locator("main .space-y-3 > button").first().click();
  await page.locator("main").getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.getByRole("progressbar", { name: "Tela 2 de 7" })).toBeVisible();
  await page.locator("main").getByRole("button", { name: /^Continuar/ }).click();
  await expect(page.getByRole("progressbar", { name: "Tela 3 de 7" })).toBeVisible();
  await page.waitForTimeout(800); // o progresso é gravado com um pequeno atraso
  await page.reload();
  await expect(page.getByRole("progressbar", { name: "Tela 3 de 7" })).toBeVisible();
});

async function novaNota(page: import("@playwright/test").Page, texto: string) {
  await page.goto("/diario");
  await page.getByRole("button", { name: "Nova nota" }).click();
  await page.getByLabel("Texto").fill(texto);
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByText(texto)).toBeVisible();
}

test("backup: restaurar devolve exatamente o que foi salvo", async ({ page }) => {
  await fazerOnboarding(page);
  await novaNota(page, "Nota que precisa sobreviver ao backup.");

  await page.goto("/configuracoes");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Baixar backup" }).click()]);
  const caminho = (await download.path())!;
  const backup = JSON.parse(readFileSync(caminho, "utf8"));
  expect(backup.app).toBe("liderar-com-empatia");
  expect(backup.diario.some((e: { tipo: string }) => e.tipo === "carta")).toBe(true);

  // Uma nota escrita depois do backup some quando ele é restaurado.
  await novaNota(page, "Nota escrita depois do backup.");
  await page.goto("/configuracoes");
  await page.locator('input[type="file"]').setInputFiles(caminho);
  await expect(page.getByText("Backup restaurado.")).toBeVisible();
  await page.goto("/diario");
  await expect(page.getByText("Nota que precisa sobreviver ao backup.")).toBeVisible();
  await expect(page.getByText("Nota escrita depois do backup.")).toHaveCount(0);
});

test("apagar tudo volta ao começo, e o começo não guarda nada do antes", async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/configuracoes");
  await page.getByRole("button", { name: "Apagar meus dados" }).click();
  await page.getByRole("button", { name: "Sim, apagar tudo" }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await expect(page.getByRole("button", { name: "Começar o diagnóstico" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Começar o diagnóstico" })).toBeVisible();
});
