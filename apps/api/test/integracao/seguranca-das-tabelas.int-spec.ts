import { sql } from 'drizzle-orm';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

describe('Segurança das tabelas (documento 14, seção 5.4)', () => {
  let teste: BancoDeTeste;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
  });

  afterAll(async () => {
    await teste?.parar();
  });

  it('toda tabela tem a segurança por linha ligada', async () => {
    const { rows } = await teste.banco
      .atual()
      .execute<{ tabela: string }>(
        sql`SELECT tablename AS tabela FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity`,
      );

    expect(rows).toEqual([]);
  });
});
