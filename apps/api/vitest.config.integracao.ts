import { defineConfig } from 'vitest/config';

// Testes dos adaptadores com um Postgres de verdade (Docker), um arquivo por vez.
export default defineConfig({
  test: {
    globals: true,
    include: ['test/integracao/**/*.int-spec.ts'],
    fileParallelism: false,
    hookTimeout: 120_000,
  },
});
