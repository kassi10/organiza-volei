import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { PartidasPostgres } from '../../src/adaptadores/saida/postgres/partidas-postgres.js';
import { SinoPostgres } from '../../src/adaptadores/saida/postgres/sino-postgres.js';
import type { NovaNotificacao } from '../../src/aplicacao/portas/sino.js';
import { partidaDeTeste } from '../fakes/partida-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const minuto = (minutos: number) => new Date(Date.UTC(2026, 11, 19, 12, minutos));

describe('O sino com o Postgres', () => {
  let teste: BancoDeTeste;
  let sino: SinoPostgres;
  let ana: string;
  let bia: string;
  let codigo: string;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    sino = new SinoPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
    const criar = async (nome: string) => {
      const pessoa = pessoaDeTeste({ nome, email: `${nome}@exemplo.com` });
      const [{ id }] = await teste.banco.atual().insert(pessoas).values(pessoa).returning();
      return id;
    };
    ana = await criar('ana');
    bia = await criar('bia');
    const partida = partidaDeTeste({ id: randomUUID(), organizadorId: ana, confirmados: [] });
    codigo = partida.codigo;
    await new PartidasPostgres(teste.banco).criar(partida, randomUUID());
  });

  const nova = (mudancas: Partial<NovaNotificacao> = {}): NovaNotificacao => ({
    pessoaId: ana,
    tipo: 'pediu',
    codigo,
    quem: bia,
    dados: {},
    ...mudancas,
  });

  it('devolve as últimas da pessoa, com o jogo e o nome', async () => {
    await sino.guardar([nova(), nova({ pessoaId: bia })], minuto(0));
    await sino.guardar([nova({ tipo: 'vaga-aberta', dados: { como: 'desistiu' } })], minuto(1));
    await sino.guardar([], minuto(2));

    const ultimas = await sino.ultimasDe(ana, 5);
    expect(ultimas).toMatchObject([
      { tipo: 'vaga-aberta', dados: { como: 'desistiu' }, criadaEm: minuto(1), lida: false },
      { tipo: 'pediu', codigo, nome: 'bia', partida: { modalidade: 'quadra' } },
    ]);
    expect(await sino.ultimasDe(ana, 1)).toHaveLength(1);
  });

  it('marca como lidas só as da pessoa, até o instante', async () => {
    await sino.guardar([nova(), nova({ pessoaId: bia })], minuto(0));
    await sino.guardar([nova()], minuto(1));
    await sino.marcarLidas(ana, minuto(0), minuto(5));
    expect(await sino.quantasNovas(ana)).toBe(1);
    expect(await sino.quantasNovas(bia)).toBe(1);
  });

  it('o convite cancelado some, e só ele (RN-83)', async () => {
    const convite = nova({ tipo: 'convidado', quem: null });
    await sino.guardar([convite, nova(), { ...convite, pessoaId: bia }], minuto(0));
    await sino.apagarConvite(ana, codigo);
    expect((await sino.ultimasDe(ana, 5)).map(({ tipo }) => tipo)).toEqual(['pediu']);
    expect(await sino.quantasNovas(bia)).toBe(1);
  });

  it('apaga as antigas, e quem exclui a conta some do sino dos outros (RN-07)', async () => {
    await sino.guardar([nova()], minuto(0));
    await sino.guardar([nova(), nova({ pessoaId: bia })], minuto(1));
    await sino.apagarAntesDe(minuto(1));
    expect(await sino.ultimasDe(ana, 5)).toHaveLength(1);

    await teste.banco.atual().delete(pessoas).where(eq(pessoas.id, bia));
    expect(await sino.ultimasDe(ana, 5)).toMatchObject([{ nome: null }]);
    expect(await sino.ultimasDe(bia, 5)).toEqual([]);
  });
});
