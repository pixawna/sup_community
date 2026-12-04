import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/responsive",
  use: {
    baseURL: "http://localhost:8000",
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run start",
    url: "http://localhost:8000/playground",
    reuseExistingServer: !process.env.CI,
  },
});
