import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { sql } from 'drizzle-orm';
import { BancoPostgres } from '../../src/adaptadores/saida/postgres/banco-postgres.js';
import { migrar } from '../../src/adaptadores/saida/postgres/migrar.js';

export interface BancoDeTeste {
  url: string;
  banco: BancoPostgres;
  limpar(): Promise<void>;
  parar(): Promise<void>;
}

/** Sobe um Postgres só para o teste, com as migrações aplicadas. */
export async function iniciarBancoDeTeste(): Promise<BancoDeTeste> {
  const container = await new PostgreSqlContainer('postgres:17-alpine').start();
  const url = container.getConnectionUri();
  await migrar(url);
  const banco = new BancoPostgres(url);

  return {
    url,
    banco,
    async limpar() {
      await banco.atual().execute(sql`
        DO $$
        DECLARE tabelas text;
        BEGIN
          SELECT string_agg(format('%I.%I', schemaname, tablename), ', ') INTO tabelas
          FROM pg_tables WHERE schemaname = 'public';
          IF tabelas IS NOT NULL THEN
            EXECUTE 'TRUNCATE ' || tabelas || ' CASCADE';
          END IF;
        END $$`);
    },
    async parar() {
      await banco.encerrar();
      await container.stop();
    },
  };
}
