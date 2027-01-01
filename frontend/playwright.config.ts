import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 8,
  use: {
    baseURL: 'http://localhost:4321',
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    },
  },
  webServer: {
    command: 'npm run build && npx serve dist -l 4321',
    url: 'http://localhost:4321',
    timeout: 120_000,
  },
});
