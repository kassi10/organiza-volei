import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/adaptadores/saida/postgres/esquema/*.ts',
  out: './migracoes',
});
