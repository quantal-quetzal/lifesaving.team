import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const systemChrome = process.env.CHROME_PATH ??
  (existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined);

export default defineConfig({
  testDir: "./browser-tests",
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:4174",
    headless: true,
    launchOptions: {
      ...(systemChrome ? { executablePath: systemChrome } : {}),
      args: ["--no-sandbox", "--disable-crash-reporter", "--disable-breakpad"],
    },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm exec vite --host 127.0.0.1 --port 4174 --strictPort",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
