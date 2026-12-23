import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SinoEmMemoria } from '../../../test/fakes/sino-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { Avisos } from '../avisos/avisos.js';
import { PedidosDaPartida } from './pedidos-da-partida.js';

const ANA = 'pessoa-1';
const BIA = 'pessoa-2';
const CAIO = 'pessoa-3';
const DUDA = 'pessoa-4';
const CODIGO = 'abcde23456';

describe('PedidosDaPartida', () => {
  let relogio: RelogioFalso;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let pedidos: PedidosDaPartida;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T15:00:00Z');
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    const pessoas = new PessoasEmMemoria();
    for (const [nome, telefone] of [
      ['Ana Souza', '+5549999990001'],
      ['Bia Lima', '+5549999990002'],
      ['Caio Reis', '+5549999990003'],
      ['Duda Melo', '+5549999990004'],
    ]) {
      await pessoas.criar(pessoaDeTeste({ nome, telefone, email: `${nome}@exemplo.com` }));
    }
    // A Ana organiza e joga: sobram duas vagas.
    await partidas.criar(partidaDeTeste({ vagas: 3, minimo: 3 }), 'chave-1');
    pedidos = new PedidosDaPartida({
      relogio,
      partidas,
      participacoes,
      pessoas,
      transacao: new TransacaoFalsa(),
      avisos: new Avisos({
        agenda: new AgendaFalsa(),
        inscricoes: new InscricoesEmMemoria(),
        sino: new SinoEmMemoria(),
        comNotificacao: true,
      }),
    });
  });

  const erro = (codigo: string) => expect.objectContaining({ codigo });
  const pedido = (pessoaId: string, hora: string, mudancas: Partial<Participacao> = {}) =>
    participacaoDeTeste({
      pessoaId,
      pedidoEm: new Date(`2026-12-19T${hora}:00Z`),
      ...mudancas,
    });

  it('mostra cada pedido na ordem, com o que o admin precisa para decidir (RN-04 e RN-66)', async () => {
    await participacoes.salvar([
      pedido(CAIO, '13:05'),
      pedido(BIA, '13:00', { mensagem: 'Sou amiga do Bruno' }),
      pedido(DUDA, '12:00', { situacao: 'cancelado' }),
    ]);

    const { partida, pedidos: lista, respostas } = await pedidos.ver(ANA, CODIGO);

    expect(partida.pedidosPendentes).toBe(2);
    expect(respostas).toEqual([]);
    expect(lista).toEqual([
      {
        pessoaId: BIA,
        nome: 'Bia Lima',
        telefone: '+5549999990002',
        pedidoEm: new Date('2026-12-19T13:00:00Z'),
        posicoes: ['central'],
        mensagem: 'Sou amiga do Bruno',
        jogosCumpridos: 0,
      },
      expect.objectContaining({ pessoaId: CAIO, nome: 'Caio Reis', mensagem: null }),
    ]);
  });

  it('conta como cumprido o jogo que terminou com o mínimo, com a pessoa confirmada (D-101)', async () => {
    const jogo = (id: string, mudancas: object) =>
      partidas.criar(
        partidaDeTeste({
          id,
          codigo: id,
          minimo: 2,
          inicio: new Date('2026-12-10T23:00:00Z'),
          confirmados: [ANA, BIA].map((pessoaId) => ({
            pessoaId,
            posicoes: [],
            desde: new Date('2026-12-01T12:00:00Z'),
          })),
          ...mudancas,
        }),
        id,
      );
    await jogo('cumprido', {});
    await jogo('sem-minimo', { minimo: 3 });
    await jogo('em-andamento', { inicio: new Date('2026-12-19T13:30:00Z') });
    await jogo('outro-cumprido', { inicio: new Date('2026-12-19T13:00:00Z') });
    await participacoes.salvar([
      pedido(BIA, '13:00'),
      pedido(CAIO, '13:05'),
      pedido(CAIO, '13:05', { partidaId: 'cumprido', situacao: 'espera' }),
    ]);

    const { pedidos: lista } = await pedidos.ver(ANA, CODIGO);
    expect(lista.map(({ jogosCumpridos }) => jogosCumpridos)).toEqual([2, 0]);
  });

  it('aprova na ordem do pedido e diz o que aconteceu com cada um (RN-30 e RN-62)', async () => {
    await participacoes.salvar([
      pedido(BIA, '13:00'),
      pedido(CAIO, '13:05'),
      pedido(DUDA, '13:10'),
    ]);

    const {
      partida,
      pedidos: lista,
      respostas,
    } = await pedidos.aprovar(ANA, CODIGO, [DUDA, CAIO, BIA]);

    const feita = { por: 'Ana Souza', em: relogio.agora(), agora: true };
    expect(respostas).toEqual([
      { pessoaId: BIA, nome: 'Bia Lima', situacao: 'confirmado', ...feita },
      { pessoaId: CAIO, nome: 'Caio Reis', situacao: 'confirmado', ...feita },
      { pessoaId: DUDA, nome: 'Duda Melo', situacao: 'espera', ...feita },
    ]);
    expect(lista).toEqual([]);
    // RN-18
    expect(partida).toMatchObject({
      situacao: 'confirmada',
      vagasRestantes: 0,
      pedidosPendentes: 0,
    });
  });

  it('quem foi desmarcado continua pendente (RN-62)', async () => {
    await participacoes.salvar([pedido(BIA, '13:00'), pedido(CAIO, '13:05')]);
    const { pedidos: lista } = await pedidos.aprovar(ANA, CODIGO, [CAIO]);
    expect(lista.map(({ pessoaId }) => pessoaId)).toEqual([BIA]);
  });

  it('vale a primeira resposta, e a tela fica sabendo de quem e quando (RN-71)', async () => {
    const em = new Date('2026-12-19T14:20:00Z');
    await participacoes.salvar([
      pedido(BIA, '13:00', { situacao: 'recusado', respondidoPor: ANA, respondidoEm: em }),
      // Aprovado para a espera, e depois saiu sozinho.
      pedido(CAIO, '13:05', { situacao: 'cancelado', respondidoPor: ANA, respondidoEm: em }),
    ]);

    const { respostas } = await pedidos.aprovar(ANA, CODIGO, [BIA, CAIO]);

    expect(respostas).toEqual([
      {
        pessoaId: BIA,
        nome: 'Bia Lima',
        situacao: 'recusado',
        por: 'Ana Souza',
        em,
        agora: false,
      },
      {
        pessoaId: CAIO,
        nome: 'Caio Reis',
        situacao: 'cancelado',
        por: null,
        em: null,
        agora: false,
      },
    ]);
  });

  it('recusa com o motivo, e a segunda recusa não muda o primeiro (RN-69 e RN-71)', async () => {
    await participacoes.salvar([pedido(BIA, '13:00')]);

    const primeira = await pedidos.recusar(ANA, CODIGO, BIA, 'nivel');
    const segunda = await pedidos.recusar(ANA, CODIGO, BIA, 'historico');

    expect(primeira.respostas).toMatchObject([{ situacao: 'recusado', agora: true }]);
    expect(segunda.respostas).toMatchObject([{ situacao: 'recusado', agora: false }]);
    expect(await participacoes.da('partida-1', BIA)).toMatchObject({ motivo: 'nivel' });
  });

  it('quem nunca pediu não aparece na resposta, nem o nome', async () => {
    const aprovou = await pedidos.aprovar(ANA, CODIGO, [BIA, 'nao-existe']);
    const recusou = await pedidos.recusar(ANA, CODIGO, BIA, null);
    expect([aprovou.respostas, recusou.respostas]).toEqual([[], []]);
  });

  it('só quem organiza vê e responde (RN-04 e RN-28)', async () => {
    await participacoes.salvar([pedido(BIA, '13:00')]);
    for (const quem of [BIA, CAIO]) {
      await expect(pedidos.ver(quem, CODIGO)).rejects.toThrow(erro('SO_QUEM_ORGANIZA'));
      await expect(pedidos.aprovar(quem, CODIGO, [BIA])).rejects.toThrow(erro('SO_QUEM_ORGANIZA'));
      await expect(pedidos.recusar(quem, CODIGO, BIA, null)).rejects.toThrow(
        erro('SO_QUEM_ORGANIZA'),
      );
    }
  });

  it('com o jogo começado, a lista fica vazia e ninguém responde (RN-31)', async () => {
    await participacoes.salvar([pedido(BIA, '13:00')]);
    relogio.definir('2026-12-24T23:00:00Z');

    expect((await pedidos.ver(ANA, CODIGO)).pedidos).toEqual([]);
    await expect(pedidos.aprovar(ANA, CODIGO, [BIA])).rejects.toThrow(erro('PARTIDA_JA_COMECOU'));
  });
});
