import { defineConfig } from 'vitest/config';

// Testes unitários: domínio, casos de uso e configuração, sem banco.
export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.spec.ts'],
  },
});
