import { join } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

// apps/api/migracoes, tanto a partir de src/ quanto de dist/.
const PASTA_DAS_MIGRACOES = join(import.meta.dirname, '../../../../migracoes');

/** Aplica as migrações que ainda não rodaram neste banco. */
export async function migrar(url: string): Promise<void> {
  const conexao = new pg.Client({ connectionString: url });
  await conexao.connect();
  try {
    await migrate(drizzle(conexao), { migrationsFolder: PASTA_DAS_MIGRACOES });
  } finally {
    await conexao.end();
  }
}
