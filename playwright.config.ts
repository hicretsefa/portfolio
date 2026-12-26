import { defineConfig, devices } from "@playwright/test";

const ci = !!process.env.CI;
const base = process.env.BASE_URL ?? "http://localhost:3103";
// on my laptop it uses the chrome thats already there
const channel = ci ? undefined : "chrome";

export default defineConfig({
  testDir: "e2e",
  timeout: 40_000,
  fullyParallel: true,
  retries: ci ? 2 : 0,
  reporter: ci ? "github" : "list",
  use: { baseURL: base, trace: "retain-on-failure" },
  projects: [
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
  ],
  // point BASE_URL at the live site to test that instead
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run build && npm run start", url: base, reuseExistingServer: !ci, timeout: 90_000 },
});
