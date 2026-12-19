import { defineConfig } from 'vitest/config';

// Testes ponta a ponta, pela API.
export default defineConfig({
  test: {
    globals: true,
    include: ['test/e2e/**/*.e2e-spec.ts'],
    setupFiles: ['test/e2e/ambiente.ts'],
    hookTimeout: 120_000,
  },
});
