import next from 'eslint-config-next';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/.next/**', '**/dist/**', '**/public/**', '.data/**', 'playwright-report/**', 'test-results/**', '**/next-env.d.ts'] },
  ...tseslint.configs.recommended,
  ...next.map((c) => ({ ...c, files: ['apps/web/**/*.{ts,tsx}'] })),
  { settings: { next: { rootDir: 'apps/web' }, react: { version: '19' } } },
  { files: ['**/*.{ts,tsx,mjs}'], rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }] } },
);
