import { defineConfig, devices } from "@playwright/test";

const PORTA = Number(process.env.E2E_PORTA ?? 3100);
// Ambientes com um Chrome próprio (como o container de desenvolvimento) podem apontar para ele.
const executablePath = process.env.E2E_CHROME || undefined;

/**
 * Testes de ponta a ponta. Rodam contra o build de produção: `npm run e2e` faz o build e sobe o servidor.
 * Cada teste começa num navegador limpo, sem dados no IndexedDB.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORTA}`,
    locale: "pt-BR",
    trace: "off",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 }, launchOptions: { executablePath } } },
  ],
  webServer: {
    command: `npx next start -p ${PORTA}`,
    url: `http://localhost:${PORTA}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
