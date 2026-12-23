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
import { Avisos } from '../avisos/avisos.js';
import { AvisosDosPedidos } from '../avisos/avisos-dos-pedidos.js';
import { MinhasPartidas } from '../partida/minhas-partidas.js';
import { VerPartida } from '../partida/ver-partida.js';
import { MinhaParticipacao } from './minha-participacao.js';

const ANA = 'pessoa-1';
const BIA = 'pessoa-2';
const CAIO = 'pessoa-3';
const CODIGO = 'abcde23456';
const PEDIDO = { posicoes: ['central' as const], mensagem: 'Sou amiga do Bruno' };

describe('MinhaParticipacao', () => {
  let relogio: RelogioFalso;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let minha: MinhaParticipacao;
  let ver: VerPartida;
  let minhas: MinhasPartidas;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    const pessoas = new PessoasEmMemoria();
    await pessoas.criar(pessoaDeTeste());
    await pessoas.criar(pessoaDeTeste({ email: 'bia@exemplo.com', nome: 'Bia Lima' }));
    await pessoas.criar(pessoaDeTeste({ email: 'caio@exemplo.com', nome: 'Caio Reis' }));
    await partidas.criar(partidaDeTeste(), 'chave-1');
    const deps = { relogio, partidas, participacoes, pessoas };
    const agenda = new AgendaFalsa();
    const inscricoes = new InscricoesEmMemoria();
    minha = new MinhaParticipacao({
      ...deps,
      transacao: new TransacaoFalsa(),
      avisos: new Avisos({ agenda, inscricoes, sino: new SinoEmMemoria(), comNotificacao: false }),
      avisosDosPedidos: new AvisosDosPedidos({ agenda, partidas }),
    });
    ver = new VerPartida(deps);
    minhas = new MinhasPartidas(deps);
  });

  const erro = (codigo: string) => expect.objectContaining({ codigo });

  it('pedir guarda o pedido e mostra que ele espera resposta (RN-28)', async () => {
    const vista = await minha.pedir(BIA, CODIGO, PEDIDO);

    expect(vista).toMatchObject({
      souConfirmado: false,
      quantosConfirmados: 1,
      orientacoes: null,
      pedidosPendentes: null,
      minha: {
        situacao: 'pendente',
        posicoes: ['central'],
        pedidoEm: relogio.agora(),
        lugarNaEspera: null,
      },
    });
    expect(await participacoes.da('partida-1', BIA)).toMatchObject({
      mensagem: 'Sou amiga do Bruno',
    });
  });

  it('pedir duas vezes deixa um pedido só, com a primeira hora', async () => {
    const primeira = await minha.pedir(BIA, CODIGO, PEDIDO);
    relogio.definir('2026-12-19T12:05:00Z');
    const segunda = await minha.pedir(BIA, CODIGO, { ...PEDIDO, mensagem: 'Outra' });

    expect(segunda.minha).toEqual(primeira.minha);
    expect(await participacoes.nasPartidas(['partida-1'], ['pendente'])).toHaveLength(1);
  });

  it('o link errado não leva a lugar nenhum', async () => {
    await expect(minha.pedir(BIA, 'naoexiste2', PEDIDO)).rejects.toThrow(
      erro('PARTIDA_NAO_ENCONTRADA'),
    );
    await expect(minha.sair(BIA, "'; drop")).rejects.toThrow(erro('PARTIDA_NAO_ENCONTRADA'));
  });

  it('cada pessoa pede em até 20 partidas em 24 horas (RN-122)', async () => {
    for (let i = 1; i <= 21; i++) {
      const codigo = `partida${String.fromCharCode(96 + i)}22`;
      await partidas.criar(partidaDeTeste({ id: `outra-${i}`, codigo }), `outra-${i}`);
      if (i <= 20) {
        await minha.pedir(BIA, codigo, PEDIDO);
      }
    }

    await expect(minha.pedir(BIA, 'partidau22', PEDIDO)).rejects.toThrow(erro('MUITOS_PEDIDOS'));
    expect((await minha.pedir(BIA, 'partidaa22', PEDIDO)).minha?.situacao).toBe('pendente');
    expect((await minha.pedir(CAIO, 'partidau22', PEDIDO)).minha?.situacao).toBe('pendente');

    relogio.definir('2026-12-20T12:00:00Z');
    expect((await minha.pedir(BIA, 'partidau22', PEDIDO)).minha?.situacao).toBe('pendente');
  });

  it('cancelar e pedir de novo conta: são até 3 por partida em 24 horas (RN-122)', async () => {
    await partidas.criar(partidaDeTeste({ id: 'outra', codigo: 'outra22222' }), 'outra');
    for (let i = 1; i <= 3; i++) {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await minha.sair(BIA, CODIGO);
    }

    await expect(minha.pedir(BIA, CODIGO, PEDIDO)).rejects.toThrow(erro('MUITOS_PEDIDOS'));
    expect((await minha.pedir(CAIO, CODIGO, PEDIDO)).minha?.situacao).toBe('pendente');
    expect((await minha.pedir(BIA, 'outra22222', PEDIDO)).minha?.situacao).toBe('pendente');

    relogio.definir('2026-12-20T12:00:00Z');
    expect((await minha.pedir(BIA, CODIGO, PEDIDO)).minha?.situacao).toBe('pendente');
  });

  it('os repetidos entram na conta dos 20 (RN-122)', async () => {
    for (let i = 1; i <= 10; i++) {
      const codigo = `partida${String.fromCharCode(96 + i)}22`;
      await partidas.criar(partidaDeTeste({ id: `outra-${i}`, codigo }), `outra-${i}`);
      await minha.pedir(BIA, codigo, PEDIDO);
      await minha.sair(BIA, codigo);
      await minha.pedir(BIA, codigo, PEDIDO);
    }

    await expect(minha.pedir(BIA, CODIGO, PEDIDO)).rejects.toThrow(erro('MUITOS_PEDIDOS'));
  });

  it('cancelar tira o pedido, e dá para pedir de novo (RN-32)', async () => {
    await minha.pedir(BIA, CODIGO, PEDIDO);
    expect((await minha.sair(BIA, CODIGO)).minha).toBeNull();
    expect((await minha.pedir(BIA, CODIGO, PEDIDO)).minha?.situacao).toBe('pendente');
  });

  it('mudar a posição aparece na hora (RN-110)', async () => {
    const vista = await minha.mudarPosicao(ANA, CODIGO, ['levantador']);
    expect(vista.minha?.posicoes).toEqual(['levantador']);
    expect(vista.confirmados).toMatchObject([{ nome: 'Ana Souza', posicoes: ['levantador'] }]);
  });

  describe('o que cada um vê', () => {
    const naEspera = (pessoaId: string, hora: string) =>
      participacaoDeTeste({
        pessoaId,
        situacao: 'espera',
        pedidoEm: new Date(`2026-12-19T${hora}:00Z`),
      });

    it('o lugar na lista de espera segue a hora do pedido (RN-30 e RN-72)', async () => {
      await participacoes.salvar([naEspera(BIA, '11:30'), naEspera(CAIO, '11:00')]);

      expect((await ver.executar(CODIGO, CAIO)).minha).toMatchObject({ lugarNaEspera: 1 });
      expect((await ver.executar(CODIGO, BIA)).minha).toMatchObject({ lugarNaEspera: 2 });
    });

    it('só quem organiza sabe quantos pedidos esperam resposta', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await minha.pedir(CAIO, CODIGO, PEDIDO);

      expect((await ver.executar(CODIGO, ANA)).pedidosPendentes).toBe(2);
      expect((await ver.executar(CODIGO, BIA)).pedidosPendentes).toBeNull();
      const semLogin = await ver.executar(CODIGO, null);
      expect([semLogin.pedidosPendentes, semLogin.minha]).toEqual([null, null]);
    });

    it('quando o jogo começa, o pedido sem resposta some (RN-31)', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      await participacoes.salvar([naEspera(CAIO, '11:00')]);
      relogio.definir('2026-12-24T23:00:00Z');

      expect((await ver.executar(CODIGO, BIA)).minha).toBeNull();
      expect((await ver.executar(CODIGO, CAIO)).minha).toBeNull();
      expect((await ver.executar(CODIGO, ANA)).pedidosPendentes).toBe(0);
      expect((await minhas.executar(BIA)).proximas).toEqual([]);
    });

    it('quem foi recusado sabe que não pode pedir de novo (RN-33)', async () => {
      await participacoes.salvar([participacaoDeTeste({ situacao: 'recusado' })]);
      expect((await ver.executar(CODIGO, BIA)).minha?.situacao).toBe('recusado');
    });

    it('a mensagem do pedido não aparece para ninguém na partida (RN-66)', async () => {
      await minha.pedir(BIA, CODIGO, PEDIDO);
      for (const quem of [ANA, BIA, CAIO, null]) {
        expect(JSON.stringify(await ver.executar(CODIGO, quem))).not.toContain('amiga do Bruno');
      }
    });
  });

  it('Minhas partidas mostra onde a pessoa espera, e esconde de onde ela saiu', async () => {
    for (const situacao of ['pendente', 'espera', 'recusado', 'cancelado'] as const) {
      const codigo = `${situacao}22`.slice(0, 10).padEnd(10, '2');
      await partidas.criar(partidaDeTeste({ id: situacao, codigo }), situacao);
      await participacoes.salvar([participacaoDeTeste({ partidaId: situacao, situacao })]);
    }
    const { proximas, anteriores } = await minhas.executar(BIA);
    expect(proximas.map((vista) => vista.minha?.situacao)).toEqual(['pendente', 'espera']);
    expect(anteriores).toEqual([]);
  });
});
