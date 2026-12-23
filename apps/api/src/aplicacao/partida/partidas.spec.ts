import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { dadosDaPartida, partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SinoEmMemoria } from '../../../test/fakes/sino-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import type { DadosDaPartida } from '../../dominio/partida/criar-partida.js';
import type { Partida } from '../../dominio/partida/partida.js';
import { Avisos } from '../avisos/avisos.js';
import { CriarPartida } from './criar-partida.js';
import { ListarJogos } from './listar-jogos.js';
import { MinhasPartidas } from './minhas-partidas.js';
import { VerPartida } from './ver-partida.js';

const ANA = 'pessoa-1';
const BIA = 'pessoa-2';
const CAIO = 'pessoa-3';

describe('Partidas', () => {
  let relogio: RelogioFalso;
  let partidas: PartidasEmMemoria;
  let pessoas: PessoasEmMemoria;
  let criar: CriarPartida;
  let ver: VerPartida;
  let minhas: MinhasPartidas;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    partidas = new PartidasEmMemoria();
    pessoas = new PessoasEmMemoria();
    await pessoas.criar(pessoaDeTeste());
    await pessoas.criar(pessoaDeTeste({ email: 'bia@exemplo.com', nome: 'Bia Lima' }));
    await pessoas.criar(pessoaDeTeste({ email: 'caio@exemplo.com', nome: 'Caio Reis' }));
    const segredos = new SegredosDoNode('s'.repeat(32));
    const transacao = new TransacaoFalsa();
    const participacoes = new ParticipacoesEmMemoria(partidas);
    const deps = { relogio, partidas, participacoes, pessoas };
    const avisos = new Avisos({
      agenda: new AgendaFalsa(),
      inscricoes: new InscricoesEmMemoria(),
      sino: new SinoEmMemoria(),
      comNotificacao: false,
    });
    criar = new CriarPartida({ ...deps, transacao, segredos, avisos });
    ver = new VerPartida(deps);
    minhas = new MinhasPartidas(deps);
  });

  const erro = (codigo: string) => expect.objectContaining({ codigo });

  describe('CriarPartida', () => {
    it('guarda a partida e mostra a quem criou, com um código novo para o link (RN-14)', async () => {
      const criada = await criar.executar(ANA, dadosDaPartida(), 'chave-1');
      const outra = await criar.executar(ANA, dadosDaPartida({ data: '2026-12-25' }), 'chave-2');

      expect(criada).toMatchObject({
        souAdmin: true,
        souConfirmado: true,
        organizador: 'Ana Souza',
        quantosConfirmados: 1,
        partida: { codigo: expect.stringMatching(/^[a-z2-9]{10}$/) },
      });
      expect(outra.partida.codigo).not.toBe(criada.partida.codigo);
      expect(partidas.todas.map(({ organizadorId }) => organizadorId)).toEqual([ANA, ANA]);
    });

    it('a mesma chave devolve a mesma partida, mesmo com o horário já passado', async () => {
      const primeira = await criar.executar(ANA, dadosDaPartida(), 'chave-1');
      relogio.definir('2026-12-25T12:00:00Z');

      const repetida = await criar.executar(ANA, dadosDaPartida(), 'chave-1');

      expect(repetida.partida.codigo).toBe(primeira.partida.codigo);
      expect(partidas.todas).toHaveLength(1);
      expect([primeira.comOutrosDados, repetida.comOutrosDados]).toEqual([false, false]);
    });

    it.each<[string, Partial<DadosDaPartida>]>([
      ['o horário', { hora: '19:00' }],
      ['a quadra', { local: { quadra: 'Outra Arena', endereco: '' } }],
      ['as orientações', { orientacoes: 'Levar bola' }],
      ['quem joga', { organizadorJoga: false, posicoes: [] }],
      ['a posição', { posicoes: ['central'] }],
      ['um horário que a regra recusa', { data: '2026-12-01' }],
    ])('mudou %s e mandou a mesma chave: devolve a primeira e avisa', async (_nome, mudancas) => {
      const primeira = await criar.executar(ANA, dadosDaPartida(), 'chave-1');

      const segunda = await criar.executar(ANA, dadosDaPartida(mudancas), 'chave-1');

      expect(segunda).toEqual({ ...primeira, comOutrosDados: true });
      expect(partidas.todas).toHaveLength(1);
    });

    it('convidar fixos e chamar ajuda depois de criar não conta como outros dados', async () => {
      await criar.executar(ANA, dadosDaPartida(), 'chave-1');
      const [{ id }] = partidas.todas;
      partidas.participacoes.push(
        participacaoDeTeste({ partidaId: id, situacao: 'convidado', convidadoEm: relogio.agora() }),
      );
      await partidas.salvarCoOrganizadores(id, [{ pessoaId: BIA, desde: relogio.agora() }]);

      const repetida = await criar.executar(ANA, dadosDaPartida(), 'chave-1');
      expect(repetida).toMatchObject({ comOutrosDados: false, vagasRestantes: 10 });
    });

    it('RN-121: 20 partidas em 24 horas, e repetir uma já criada não conta', async () => {
      const semJogar = dadosDaPartida({ organizadorJoga: false, posicoes: [] });
      for (let i = 1; i <= 20; i++) {
        await criar.executar(ANA, semJogar, `chave-${i}`);
      }

      await expect(criar.executar(ANA, semJogar, 'chave-21')).rejects.toEqual(
        erro('MUITAS_PARTIDAS'),
      );
      await expect(criar.executar(ANA, semJogar, 'chave-20')).resolves.toBeDefined();
      await expect(criar.executar(BIA, semJogar, 'chave-21')).resolves.toBeDefined();

      relogio.avancarMinutos(24 * 60);
      await expect(criar.executar(ANA, semJogar, 'chave-21')).resolves.toBeDefined();
    });
  });

  describe('ListarJogos', () => {
    const FILTRO = { modalidade: null, categoria: null, nivel: null, dia: null, periodo: null };

    it('"hoje" acompanha o relógio, e ninguém recebe nomes (RN-06)', async () => {
      const listar = new ListarJogos({
        relogio,
        partidas,
        pessoas,
        participacoes: new ParticipacoesEmMemoria(partidas),
      });
      const { partida } = await criar.executar(ANA, dadosDaPartida(), 'chave-1');
      expect(await listar.executar({ ...FILTRO, dia: 'hoje' })).toEqual([]);

      relogio.definir('2026-12-24T12:00:00Z');

      expect(await listar.executar({ ...FILTRO, dia: 'hoje' })).toMatchObject([
        {
          partida: { codigo: partida.codigo },
          organizador: null,
          confirmados: null,
          orientacoes: null,
        },
      ]);
    });
  });

  describe('VerPartida', () => {
    async function guardar(mudancas: Partial<Partida> = {}): Promise<void> {
      const desde = new Date('2026-12-19T12:00:00Z');
      const confirmados: Partida['confirmados'] = [
        { pessoaId: BIA, posicoes: ['ponteiro', 'oposto'], desde },
      ];
      await partidas.criar(partidaDeTeste({ confirmados, ...mudancas }), 'chave-1');
    }

    it('sem login, só a quantidade de confirmados (RN-06)', async () => {
      await guardar();

      expect(await ver.executar('abcde23456', null)).toMatchObject({
        quantosConfirmados: 1,
        vagasRestantes: 11,
        faltamParaOMinimo: 9,
        situacao: 'aberta',
        souAdmin: false,
        souConfirmado: false,
        organizador: null,
        confirmados: null,
        orientacoes: null,
      });
    });

    it('logado vê os nomes e as posições (RN-111), sem as orientações', async () => {
      await guardar();

      expect(await ver.executar('abcde23456', CAIO)).toMatchObject({
        souAdmin: false,
        souConfirmado: false,
        organizador: 'Ana Souza',
        confirmados: [{ nome: 'Bia Lima', posicoes: ['ponteiro', 'oposto'] }],
        orientacoes: null,
      });
    });

    it('o confirmado e o admin que não joga veem as orientações (D-92)', async () => {
      await guardar();

      expect(await ver.executar('abcde23456', BIA)).toMatchObject({
        souAdmin: false,
        souConfirmado: true,
        orientacoes: 'Levar água',
      });
      expect(await ver.executar('abcde23456', ANA)).toMatchObject({
        souAdmin: true,
        souConfirmado: false,
        orientacoes: 'Levar água',
      });
    });

    it('a partida privada abre para quem tem o link (RN-12)', async () => {
      await guardar({ publica: false });

      expect((await ver.executar('abcde23456', null)).partida.publica).toBe(false);
    });

    it.each(['zzzzz99999', 'curto', '', 'abcde\u000023456'])(
      'o código %j não existe',
      async (codigo) => {
        await guardar();

        await expect(ver.executar(codigo, ANA)).rejects.toEqual(erro('PARTIDA_NAO_ENCONTRADA'));
      },
    );
  });

  describe('MinhasPartidas', () => {
    it('separa as próximas das anteriores no fim do jogo, e não no início', async () => {
      const guardar = (id: string, inicio: string) =>
        partidas.criar(partidaDeTeste({ id, codigo: id, inicio: new Date(inicio) }), id);
      await guardar('ontem', '2026-12-18T23:00:00Z');
      await guardar('agora', '2026-12-19T11:00:00Z');
      await guardar('terminou', '2026-12-19T10:00:00Z');
      await guardar('depois', '2026-12-21T23:00:00Z');
      await guardar('amanha', '2026-12-20T23:00:00Z');

      const { proximas, anteriores } = await minhas.executar(ANA);

      expect(proximas.map(({ partida }) => partida.codigo)).toEqual(['agora', 'amanha', 'depois']);
      expect(anteriores.map(({ partida }) => partida.codigo)).toEqual(['terminou', 'ontem']);
      expect(proximas[0]).toMatchObject({ situacao: 'encerrada', organizador: 'Ana Souza' });
    });

    it('quem não tem partida recebe as listas vazias', async () => {
      expect(await minhas.executar(CAIO)).toEqual({ proximas: [], anteriores: [] });
    });
  });
});
