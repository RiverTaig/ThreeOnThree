import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  timeout: 90000,
  testDir: "./tests/browser",
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: process.platform === "win32" ? "chrome" : undefined,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "iphone-layout",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
    {
      name: "android-layout",
      use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 5174 --strictPort",
    url: "http://127.0.0.1:5174",
    reuseExistingServer: !process.env.CI,
  },
});
