import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ONZE, concluirModulos, fazerOnboarding } from "./ajuda";

async function semViolacoes(page: Page, rota: string) {
  await page.goto(rota);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const resumo = r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
  expect(resumo, `${rota}\n${resumo.join("\n")}`).toEqual([]);
}

const rotasCurso = [
  "/hoje",
  "/trilha",
  "/trilha/m5",
  "/trilha/m5/m5-l1",
  "/trilha/m5/m5-l2",
  "/trilha/m5/m5-simulado",
  "/trilha/m5/m5-quiz",
  "/trilha/m5/m5-missao",
  "/biblioteca",
  "/biblioteca?agora=1",
  "/biblioteca/sbi",
  "/kit",
  "/para-ir-alem",
  "/diario",
  "/progresso",
  "/configuracoes",
  "/encerramento",
  "/encerramento/simulado",
  "/encerramento/plano",
  "/encerramento/carta",
];

for (const tema of ["claro", "escuro"] as const) {
  test.describe(`axe, tema ${tema}`, () => {
    test.use({ colorScheme: tema === "claro" ? "light" : "dark" });

    test("telas do onboarding", async ({ page }) => {
      await semViolacoes(page, "/");
      await page.getByRole("button", { name: "Começar o diagnóstico" }).click();
      await page.waitForURL("**/comecar/diagnostico");
      await semViolacoes(page, "/comecar/diagnostico");
    });

    test("telas do curso e do encerramento", async ({ page }) => {
      test.slow();
      await fazerOnboarding(page);
      await concluirModulos(page, ONZE);
      for (const rota of rotasCurso) await semViolacoes(page, rota);
    });
  });
}

test("teclado: o link de pular para o conteúdo é o primeiro foco e funciona", async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/biblioteca");
  await page.keyboard.press("Tab");
  const pular = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(pular).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#conteudo$/);
});

test("teclado: dá para responder uma questão do quiz só com o teclado", async ({ page }) => {
  await fazerOnboarding(page);
  await page.goto("/trilha/m5/m5-quiz");
  const primeira = page.locator("main ol > li").first().getByRole("button").first();
  await primeira.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("main ol > li").first()).toContainText(/Boa escolha|Tentador, mas…/);
});
