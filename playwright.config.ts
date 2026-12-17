import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:5173";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    viewport: { width: 720, height: 900 },
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: { command: "npm run dev -- --strictPort", url: baseURL, reuseExistingServer: true },
});
