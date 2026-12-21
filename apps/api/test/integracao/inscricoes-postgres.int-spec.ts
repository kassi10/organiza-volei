import { eq } from 'drizzle-orm';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { InscricoesPostgres } from '../../src/adaptadores/saida/postgres/inscricoes-postgres.js';
import { inscricaoDeTeste } from '../fakes/inscricao-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const minuto = (minutos: number) => new Date(Date.UTC(2026, 11, 19, 12, minutos));

describe('Inscrições de aviso com o Postgres', () => {
  let teste: BancoDeTeste;
  let inscricoes: InscricoesPostgres;
  let ana: string;
  let bia: string;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    inscricoes = new InscricoesPostgres(teste.banco);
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
  });

  it('o mesmo endereço troca de dono e de chaves, sem criar outra', async () => {
    await inscricoes.guardar(ana, inscricaoDeTeste(), minuto(0));
    const nova = inscricaoDeTeste();
    await inscricoes.guardar(bia, nova, minuto(1));

    expect(await inscricoes.idsDaPessoa(ana)).toEqual([]);
    const [id] = await inscricoes.idsDaPessoa(bia);
    expect(await inscricoes.porId(id)).toEqual({ id, pessoaId: bia, ...nova });
  });

  it('mantém as mais novas de uma pessoa, sem mexer nas de outra', async () => {
    await inscricoes.guardar(bia, inscricaoDeTeste('da-bia'), minuto(0));
    for (const aparelho of [1, 2, 3]) {
      await inscricoes.guardar(ana, inscricaoDeTeste(`celular-${aparelho}`), minuto(aparelho));
    }
    await inscricoes.guardar(ana, inscricaoDeTeste('celular-1'), minuto(4));
    await inscricoes.manterAsMaisNovas(ana, 2);

    const ids = await inscricoes.idsDaPessoa(ana);
    const finais = await Promise.all(ids.map(async (id) => (await inscricoes.porId(id))!.endereco));
    expect(finais).toHaveLength(2);
    expect(new Set(finais.map((endereco) => endereco.at(-1)))).toEqual(new Set(['1', '3']));
    expect(await inscricoes.idsDaPessoa(bia)).toHaveLength(1);
  });

  it('apaga por aparelho, por id e junto com a conta (RN-07)', async () => {
    const { endereco } = inscricaoDeTeste();
    await inscricoes.guardar(ana, inscricaoDeTeste(), minuto(0));
    await inscricoes.apagarDaPessoa(bia, endereco);
    expect(await inscricoes.idsDaPessoa(ana)).toHaveLength(1);
    await inscricoes.apagarDaPessoa(ana, endereco);
    expect(await inscricoes.idsDaPessoa(ana)).toEqual([]);

    await inscricoes.guardar(ana, inscricaoDeTeste(), minuto(0));
    const [id] = await inscricoes.idsDaPessoa(ana);
    await inscricoes.apagar(id);
    expect(await inscricoes.porId(id)).toBeNull();

    await inscricoes.guardar(ana, inscricaoDeTeste(), minuto(0));
    await teste.banco.atual().delete(pessoas).where(eq(pessoas.id, ana));
    expect(await inscricoes.idsDaPessoa(ana)).toEqual([]);
  });
});
