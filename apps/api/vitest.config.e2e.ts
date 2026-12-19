import { defineConfig } from 'vitest/config';

// Testes ponta a ponta, pela API.
export default defineConfig({
  test: {
    globals: true,
    include: ['test/e2e/**/*.e2e-spec.ts'],
  },
});
