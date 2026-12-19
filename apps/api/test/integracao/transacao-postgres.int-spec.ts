import { sql } from 'drizzle-orm';
import { TransacaoPostgres } from '../../src/adaptadores/saida/postgres/transacao-postgres.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

describe('TransacaoPostgres', () => {
  let teste: BancoDeTeste;
  let transacao: TransacaoPostgres;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    await teste.banco.atual().execute(sql`CREATE TABLE teste_transacao (valor int)`);
    transacao = new TransacaoPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  async function inserir(valor: number): Promise<void> {
    await teste.banco.atual().execute(sql`INSERT INTO teste_transacao VALUES (${valor})`);
  }

  async function contar(valor: number): Promise<number> {
    const { rows } = await teste.banco
      .atual()
      .execute<{ total: number }>(
        sql`SELECT count(*)::int AS total FROM teste_transacao WHERE valor = ${valor}`,
      );
    return rows[0].total;
  }

  it('confirma o que foi gravado quando o trabalho termina bem', async () => {
    await transacao.executar(() => inserir(1));

    expect(await contar(1)).toBe(1);
  });

  it('desfaz tudo quando o trabalho lança erro', async () => {
    const trabalho = transacao.executar(async () => {
      await inserir(2);
      throw new Error('falhou');
    });

    await expect(trabalho).rejects.toThrow('falhou');
    expect(await contar(2)).toBe(0);
  });

  it('executar dentro de executar usa a mesma transação', async () => {
    const trabalho = transacao.executar(async () => {
      await transacao.executar(() => inserir(3));
      throw new Error('falhou');
    });

    await expect(trabalho).rejects.toThrow('falhou');
    expect(await contar(3)).toBe(0);
  });
});
