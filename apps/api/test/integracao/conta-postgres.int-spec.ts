import { sql } from 'drizzle-orm';
import { ErroDeBanco } from '../../src/adaptadores/saida/postgres/erro-de-banco.js';
import { pessoas as tabelaPessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { sessoes as tabelaSessoes } from '../../src/adaptadores/saida/postgres/esquema/sessoes.js';
import { PessoasPostgres } from '../../src/adaptadores/saida/postgres/pessoas-postgres.js';
import { SessoesPostgres } from '../../src/adaptadores/saida/postgres/sessoes-postgres.js';
import { TransacaoPostgres } from '../../src/adaptadores/saida/postgres/transacao-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import { CadastrarPessoa } from '../../src/aplicacao/conta/cadastrar-pessoa.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { ConcluirLogin } from '../../src/aplicacao/login/concluir-login.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const AGORA = new Date('2026-12-19T12:00:00Z');
const AMANHA = new Date('2026-12-20T12:00:00Z');

describe('Conta com o Postgres', () => {
  let teste: BancoDeTeste;
  let pessoas: PessoasPostgres;
  let sessoes: SessoesPostgres;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    pessoas = new PessoasPostgres(teste.banco);
    sessoes = new SessoesPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  describe('pessoas', () => {
    it('criar devolve a pessoa, que é achada pelo id, pelo e-mail e pelo Google', async () => {
      const nova = pessoaDeTeste({ googleSub: 'google-1' });

      const criada = await pessoas.criar(nova);

      expect(criada).toEqual({ ...nova, id: expect.any(String) });
      expect(await pessoas.porId(criada!.id)).toEqual(criada);
      expect(await pessoas.porEmail('ana@exemplo.com')).toEqual(criada);
      expect(await pessoas.porGoogleSub('google-1')).toEqual(criada);
    });

    it('quem não existe devolve null', async () => {
      expect(await pessoas.porId('0b4f7a52-6f0e-4c0e-9a3c-1f6f5f2f9a10')).toBeNull();
      expect(await pessoas.porEmail('ninguem@exemplo.com')).toBeNull();
      expect(await pessoas.porGoogleSub('ninguem')).toBeNull();
    });

    it('criar com e-mail repetido devolve null e mantém a conta original', async () => {
      const original = await pessoas.criar(pessoaDeTeste());

      expect(await pessoas.criar(pessoaDeTeste({ nome: 'Outra Pessoa' }))).toBeNull();
      expect(await pessoas.porEmail('ana@exemplo.com')).toEqual(original);
    });

    it('criar com a conta Google repetida devolve null', async () => {
      await pessoas.criar(pessoaDeTeste({ googleSub: 'google-1' }));

      const repetida = pessoaDeTeste({ googleSub: 'google-1', email: 'bia@exemplo.com' });
      expect(await pessoas.criar(repetida)).toBeNull();
    });

    it('editar e ligar o Google mudam só aquela pessoa', async () => {
      const ana = await pessoas.criar(pessoaDeTeste());
      const bia = await pessoas.criar(pessoaDeTeste({ email: 'bia@exemplo.com' }));

      const dados = { nome: 'Ana Lima', telefone: '+5549988888888', alturaCm: null };
      const editada = await pessoas.editar(ana!.id, dados);
      await pessoas.ligarGoogle(ana!.id, 'google-1');

      expect(editada).toEqual({ ...ana, ...dados });
      expect(await pessoas.porId(ana!.id)).toEqual({ ...editada, googleSub: 'google-1' });
      expect(await pessoas.porId(bia!.id)).toEqual(bia);
    });
  });

  describe('sessões', () => {
    async function novaPessoa(email = 'ana@exemplo.com'): Promise<string> {
      return (await pessoas.criar(pessoaDeTeste({ email })))!.id;
    }

    it('cria, acha pelo hash, renova e apaga', async () => {
      const pessoaId = await novaPessoa();
      await sessoes.criar({ pessoaId, hash: 'a', usadaEm: AGORA, expiraEm: AMANHA });

      const sessao = await sessoes.porHash('a');
      expect(sessao).toEqual({
        id: expect.any(String),
        pessoaId,
        usadaEm: AGORA,
        expiraEm: AMANHA,
      });

      const depois = new Date('2027-01-01T12:00:00Z');
      await sessoes.renovar(sessao!.id, AMANHA, depois);
      expect(await sessoes.porHash('a')).toMatchObject({ usadaEm: AMANHA, expiraEm: depois });

      await sessoes.apagarPorHash('a');
      expect(await sessoes.porHash('a')).toBeNull();
    });

    it('apaga só as vencidas, e só daquela pessoa', async () => {
      const ana = await novaPessoa();
      const bia = await novaPessoa('bia@exemplo.com');
      await sessoes.criar({ pessoaId: ana, hash: 'vencida', usadaEm: AGORA, expiraEm: AGORA });
      await sessoes.criar({ pessoaId: ana, hash: 'valida', usadaEm: AGORA, expiraEm: AMANHA });
      await sessoes.criar({ pessoaId: bia, hash: 'de-bia', usadaEm: AGORA, expiraEm: AGORA });

      await sessoes.apagarVencidas(ana, AGORA);

      expect(await sessoes.porHash('vencida')).toBeNull();
      expect(await sessoes.porHash('valida')).not.toBeNull();
      expect(await sessoes.porHash('de-bia')).not.toBeNull();
    });

    it('somem junto com a pessoa', async () => {
      const pessoaId = await novaPessoa();
      await sessoes.criar({ pessoaId, hash: 'a', usadaEm: AGORA, expiraEm: AMANHA });

      await teste.banco.atual().delete(tabelaPessoas);

      expect(await teste.banco.atual().select().from(tabelaSessoes)).toEqual([]);
    });
  });

  it('dois cadastros ao mesmo tempo criam uma conta e abrem duas sessões', async () => {
    const relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    const segredos = new SegredosDoNode('s'.repeat(32));
    const abrirSessao = new AbrirSessao({ relogio, sessoes, segredos });
    const cadastrar = new CadastrarPessoa({
      relogio,
      transacao: new TransacaoPostgres(teste.banco),
      pessoas,
      segredos,
      concluirLogin: new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao }),
    });
    const pedido = {
      tokenDeCadastro: segredos.assinarCadastro(
        { email: 'ana@exemplo.com', googleSub: 'google-ana', nomeSugerido: null },
        AMANHA,
      ),
      nome: 'Ana Souza',
      telefone: '49999999999',
      dataDeNascimento: '1995-05-10',
      altura: '',
      versaoDosTermos: 'teste-2026-12',
    };

    const entradas = await Promise.all([cadastrar.executar(pedido), cadastrar.executar(pedido)]);

    expect(entradas.map(({ situacao }) => situacao)).toEqual(['dentro', 'dentro']);
    expect(await teste.banco.atual().select().from(tabelaPessoas)).toHaveLength(1);
    expect(await teste.banco.atual().select().from(tabelaSessoes)).toHaveLength(2);
  });

  describe('erro do banco não leva os dados da consulta', () => {
    // Um erro guarda o e-mail nos parâmetros da consulta. O outro, na própria mensagem do Postgres.
    const consultas = {
      'campo obrigatório vazio': () =>
        teste.banco
          .atual()
          .insert(tabelaPessoas)
          .values(pessoaDeTeste({ nome: null as unknown as string })),
      'valor que não serve': () =>
        teste.banco.atual().execute(sql`SELECT ${'ana@exemplo.com'}::uuid`),
    };

    async function erroDe(trabalho: () => PromiseLike<unknown>): Promise<ErroDeBanco> {
      try {
        await trabalho();
      } catch (erro) {
        return erro as ErroDeBanco;
      }
      throw new Error('A consulta deveria falhar');
    }

    function conferir(erro: ErroDeBanco, codigo: string): void {
      expect(erro).toBeInstanceOf(ErroDeBanco);
      expect(erro.message).toContain(codigo);
      expect(`${erro.message} ${erro.stack} ${JSON.stringify(erro)}`).not.toContain('ana@');
      expect(erro.cause).toBeUndefined();
    }

    it.each([
      ['campo obrigatório vazio', '23502'],
      ['valor que não serve', '22P02'],
    ] as const)('%s', async (nome, codigo) => {
      conferir(await erroDe(consultas[nome]), codigo);
      conferir(await erroDe(() => teste.banco.emTransacao(async () => consultas[nome]())), codigo);
    });
  });
});
