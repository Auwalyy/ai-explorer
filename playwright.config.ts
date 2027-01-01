import { defineConfig, devices } from '@playwright/test';
/** Runs against a temporary database, the sandbox payment provider and an email outbox. Nothing leaves this computer. */
const WEB = 'http://localhost:3210';
export default defineConfig({
  testDir: 'tests/e2e', timeout: 120_000, expect: { timeout: 20_000 }, workers: process.env.CI ? 2 : 3, retries: process.env.CI ? 1 : 0, reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: WEB, trace: 'retain-on-failure', screenshot: 'only-on-failure', locale: 'en-NG', timezoneId: 'Africa/Lagos' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile/ }, { name: 'phone', use: { ...devices['Galaxy S9+'] }, testMatch: /mobile/ }],
  webServer: { command: 'npx tsx scripts/dev.ts', url: `${WEB}/api/v1/products`, reuseExistingServer: !process.env.CI, timeout: 240_000, env: { EPHEMERAL_DB: 'true', WEB_PORT: '3210', API_PORT: '4210', E2E_ADMIN_PASSWORD: 'e2e only password', ...(process.env.WEB_MODE ? { WEB_MODE: process.env.WEB_MODE } : {}) } },
});
