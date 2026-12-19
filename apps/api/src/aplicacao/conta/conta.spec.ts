import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SessoesEmMemoria } from '../../../test/fakes/sessoes-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from '../login/abrir-sessao.js';
import { ConcluirLogin } from '../login/concluir-login.js';
import { CadastrarPessoa, type PedidoDeCadastro } from './cadastrar-pessoa.js';
import { EditarPerfil } from './editar-perfil.js';

const IDENTIDADE = { email: 'ana@exemplo.com', googleSub: 'google-ana', nomeSugerido: null };

describe('Conta', () => {
  let relogio: RelogioFalso;
  let pessoas: PessoasEmMemoria;
  let sessoes: SessoesEmMemoria;
  let segredos: SegredosDoNode;
  let cadastrar: CadastrarPessoa;

  beforeEach(() => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    pessoas = new PessoasEmMemoria();
    sessoes = new SessoesEmMemoria();
    segredos = new SegredosDoNode('s'.repeat(32));
    const abrirSessao = new AbrirSessao({ relogio, sessoes, segredos });
    const concluirLogin = new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao });
    const transacao = new TransacaoFalsa();
    cadastrar = new CadastrarPessoa({ relogio, transacao, pessoas, segredos, concluirLogin });
  });

  const erro = (codigo: string) => expect.objectContaining({ codigo });

  function pedido(dados: Partial<PedidoDeCadastro> = {}): PedidoDeCadastro {
    return {
      tokenDeCadastro: segredos.assinarCadastro(IDENTIDADE, new Date('2026-12-19T12:30:00Z')),
      nome: ' Ana  Souza ',
      telefone: '(49) 99999-9999',
      dataDeNascimento: '1995-05-10',
      altura: '1,78',
      versaoDosTermos: 'teste-2026-12',
      ...dados,
    };
  }

  describe('CadastrarPessoa', () => {
    it('cria a conta e já entra, guardando a versão e a hora do aceite (RN-07)', async () => {
      const resultado = await cadastrar.executar(pedido());

      expect(resultado).toEqual({
        situacao: 'dentro',
        token: expect.any(String),
        pessoa: {
          id: expect.any(String),
          email: 'ana@exemplo.com',
          googleSub: 'google-ana',
          nome: 'Ana Souza',
          telefone: '+5549999999999',
          dataDeNascimento: '1995-05-10',
          alturaCm: 178,
          versaoDosTermos: 'teste-2026-12',
          termosAceitosEm: new Date('2026-12-19T12:00:00Z'),
        },
      });
      expect(sessoes.todas).toHaveLength(1);
    });

    it('sem altura, o cadastro termina do mesmo jeito (RN-120)', async () => {
      expect(await cadastrar.executar(pedido({ altura: '' }))).toMatchObject({
        situacao: 'dentro',
        pessoa: { alturaCm: null },
      });
    });

    it('token vencido, com 30 minutos', async () => {
      const vencendo = pedido();
      relogio.definir('2026-12-19T12:30:00Z');

      await expect(cadastrar.executar(vencendo)).rejects.toThrow(erro('CADASTRO_VENCIDO'));
    });

    it.each([
      ['MENOR_DE_18', { dataDeNascimento: '2008-12-20' }],
      ['NOME_INVALIDO', { nome: '' }],
      ['TELEFONE_INVALIDO', { telefone: '3322-1234' }],
      ['ALTURA_INVALIDA', { altura: '3' }],
      ['TERMOS_MUDARAM', { versaoDosTermos: 'antiga' }],
      ['CADASTRO_VENCIDO', { tokenDeCadastro: 'inventado' }],
    ])('%s: nenhuma pessoa é criada', async (codigo, dados) => {
      await expect(cadastrar.executar(pedido(dados))).rejects.toThrow(erro(codigo));

      expect(pessoas.todas).toEqual([]);
      expect(sessoes.todas).toEqual([]);
    });

    it('os 18 anos contam no dia de Chapecó, e não no do servidor (RN-05)', async () => {
      const faz18NoDia20 = { dataDeNascimento: '2008-12-20' };
      const tokenDeCadastro = segredos.assinarCadastro(
        IDENTIDADE,
        new Date('2026-12-20T03:30:00Z'),
      );

      relogio.definir('2026-12-20T02:59:00Z');
      await expect(
        cadastrar.executar(pedido({ ...faz18NoDia20, tokenDeCadastro })),
      ).rejects.toThrow(erro('MENOR_DE_18'));

      relogio.definir('2026-12-20T03:00:00Z');
      expect(await cadastrar.executar(pedido({ ...faz18NoDia20, tokenDeCadastro }))).toMatchObject({
        situacao: 'dentro',
      });
    });

    it('se a conta já existe, entra nela sem mudar os dados', async () => {
      await cadastrar.executar(pedido());

      const segundo = await cadastrar.executar(pedido({ nome: 'Outro Nome' }));

      expect(segundo).toMatchObject({ situacao: 'dentro', pessoa: { nome: 'Ana Souza' } });
      expect(pessoas.todas).toHaveLength(1);
      expect(sessoes.todas).toHaveLength(2);
    });
  });

  describe('EditarPerfil (RN-105)', () => {
    it('muda nome, telefone e altura, e altura vazia apaga', async () => {
      const ana = (await pessoas.criar(pessoaDeTeste()))!;
      const editar = new EditarPerfil(pessoas);

      const dados = { nome: ' Ana Lima', telefone: '49 98888-8888' };
      expect(await editar.executar(ana.id, { ...dados, altura: '1,8' })).toEqual({
        ...ana,
        nome: 'Ana Lima',
        telefone: '+5549988888888',
        alturaCm: 180,
      });
      expect(await editar.executar(ana.id, { ...dados, altura: '' })).toMatchObject({
        alturaCm: null,
      });
    });

    it.each([
      ['NOME_INVALIDO', { nome: '' }],
      ['TELEFONE_INVALIDO', { telefone: '' }],
      ['ALTURA_INVALIDA', { altura: 'alto' }],
    ])('%s: nada muda', async (codigo, dados) => {
      const ana = (await pessoas.criar(pessoaDeTeste()))!;
      const validos = { nome: 'Ana Lima', telefone: '49988888888', altura: '' };

      await expect(
        new EditarPerfil(pessoas).executar(ana.id, { ...validos, ...dados }),
      ).rejects.toThrow(erro(codigo));

      expect(await pessoas.porId(ana.id)).toEqual(ana);
    });
  });
});
