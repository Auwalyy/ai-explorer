import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
const alias = { '@': fileURLToPath(new URL('./apps/web/src', import.meta.url)) };
export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: 'unit', include: ['tests/unit/**/*.test.ts'], env: { NODE_ENV: 'test' } } },
      { test: { name: 'integration', include: ['tests/integration/**/*.test.ts'], globalSetup: 'tests/helpers/mongo.ts', testTimeout: 30_000, hookTimeout: 40_000, env: { NODE_ENV: 'test', PAYMENTS_SANDBOX: 'true', PAYMENTS_PRIMARY: 'sandbox', PAYSTACK_SECRET_KEY: 'sk_test_unit', STORAGE_LOCAL_DIR: '.data/test-uploads', WEB_ORIGIN: 'http://localhost:3000' } } },
    ],
  },
});
