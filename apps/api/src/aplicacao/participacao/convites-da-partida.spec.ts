import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import type { Partida } from '../../dominio/partida/partida.js';
import { Avisos } from '../avisos/avisos.js';
import { AvisosDosPedidos } from '../avisos/avisos-dos-pedidos.js';
import { MontarAviso } from '../avisos/montar-aviso.js';
import { OrganizacaoDaPartida } from '../partida/organizacao-da-partida.js';
import { VerPartida } from '../partida/ver-partida.js';
import { ConvitesDaPartida } from './convites-da-partida.js';
import { MinhaParticipacao } from './minha-participacao.js';
import { PedidosDaPartida } from './pedidos-da-partida.js';
import { VENCER_CONVITE, VencerConvite } from './vencer-convite.js';

const [ANA, BIA, CAIO, DUDA] = ['pessoa-1', 'pessoa-2', 'pessoa-3', 'pessoa-4'];
const CODIGO = 'abcde23456';
const PRAZO = '2026-12-23T23:00:00Z';
const erro = (codigo: string) => expect.objectContaining({ codigo });

describe('Fixos e co-organizadores', () => {
  let relogio: RelogioFalso;
  let agenda: AgendaFalsa;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let convites: ConvitesDaPartida;
  let minha: MinhaParticipacao;
  let pedidos: PedidosDaPartida;
  let organizacao: OrganizacaoDaPartida;
  let vencer: VencerConvite;
  let ver: VerPartida;
  let montar: MontarAviso;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    agenda = new AgendaFalsa();
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    const pessoas = new PessoasEmMemoria();
    for (const nome of ['Ana Souza', 'Bia Lima', 'Caio Reis', 'Duda Melo']) {
      await pessoas.criar(pessoaDeTeste({ nome, email: `${nome[0]}@exemplo.com` }));
    }
    await criar({ vagas: 3, minimo: 2 });

    const avisos = new Avisos({
      agenda,
      inscricoes: new InscricoesEmMemoria(),
      comNotificacao: false,
    });
    const deps = { relogio, agenda, partidas, participacoes, pessoas, avisos };
    const comTransacao = { ...deps, transacao: new TransacaoFalsa() };
    const avisosDosPedidos = new AvisosDosPedidos(deps);
    convites = new ConvitesDaPartida(comTransacao);
    minha = new MinhaParticipacao({ ...comTransacao, avisosDosPedidos });
    pedidos = new PedidosDaPartida(comTransacao);
    organizacao = new OrganizacaoDaPartida(comTransacao);
    vencer = new VencerConvite(deps);
    ver = new VerPartida(deps);
    montar = new MontarAviso(deps);
  });

  const criar = (mudancas: Partial<Partida>) =>
    partidas.criar(partidaDeTeste(mudancas), mudancas.codigo ?? 'chave-1');
  const situacaoDe = async (pessoaId: string) =>
    (await participacoes.da('partida-1', pessoaId))?.situacao;
  const avisados = () =>
    agenda.tarefas
      .filter(({ tipo }) => tipo === 'enviar-email-de-aviso')
      .map(({ dados }) => [dados!.pessoaId, dados!.aviso]);
  const vencimentos = () => agenda.tarefas.filter(({ tipo }) => tipo === VENCER_CONVITE);

  describe('o convite', () => {
    it('ocupa a vaga, e só o admin vê quem foi convidado (RN-25)', async () => {
      const vista = await convites.convidar(ANA, CODIGO, [BIA]);

      expect(vista).toMatchObject({
        quantosConfirmados: 1,
        vagasRestantes: 1,
        faltamParaOMinimo: 1,
        convidados: [{ pessoaId: BIA, nome: 'Bia Lima', eu: false }],
      });
      expect((await ver.executar(CODIGO, CAIO)).convidados).toBeNull();
      expect((await ver.executar(CODIGO, null)).convidados).toBeNull();
      expect((await ver.executar(CODIGO, null)).vagasRestantes).toBe(1);
    });

    it('quem foi convidado vê quem chamou, e ainda não vê as orientações', async () => {
      await convites.convidar(ANA, CODIGO, [BIA]);
      expect(await ver.executar(CODIGO, BIA)).toMatchObject({
        souConfirmado: false,
        orientacoes: null,
        minha: {
          situacao: 'convidado',
          convidadoPor: 'Ana Souza',
          conviteAte: new Date(PRAZO),
          pedidoEm: null,
        },
      });
    });

    it('agenda o fim de cada convite, uma vez só (RN-27)', async () => {
      await convites.convidar(ANA, CODIGO, [BIA, CAIO]);
      await convites.convidar(ANA, CODIGO, [BIA]);
      expect(vencimentos()).toEqual([
        {
          tipo: VENCER_CONVITE,
          venceEm: new Date(PRAZO),
          dados: { codigo: CODIGO, pessoaId: BIA },
        },
        {
          tipo: VENCER_CONVITE,
          venceEm: new Date(PRAZO),
          dados: { codigo: CODIGO, pessoaId: CAIO },
        },
      ]);
    });

    it('quem não existe é ignorado, e quem não organiza não convida', async () => {
      const vista = await convites.convidar(ANA, CODIGO, ['ninguem', BIA]);
      expect(vista.convidados).toHaveLength(1);
      await expect(convites.convidar(BIA, CODIGO, [CAIO])).rejects.toEqual(
        erro('SO_QUEM_ORGANIZA'),
      );
    });

    it('com a última vaga reservada, quem é aprovado vai para a lista de espera', async () => {
      await participacoes.salvar([participacaoDeTeste({ pessoaId: DUDA })]);
      await convites.convidar(ANA, CODIGO, [BIA, CAIO]);
      const { respostas } = await pedidos.aprovar(ANA, CODIGO, [DUDA]);
      expect(respostas).toMatchObject([{ pessoaId: DUDA, situacao: 'espera' }]);
    });
  });

  describe('a resposta do fixo', () => {
    beforeEach(() => convites.convidar(ANA, CODIGO, [BIA]));

    it('confirma com a posição, e quem já estava sabe que o jogo fechou (RN-18 e RN-26)', async () => {
      const vista = await minha.confirmar(BIA, CODIGO, ['central']);

      expect(vista).toMatchObject({
        souConfirmado: true,
        situacao: 'confirmada',
        orientacoes: 'Levar água',
        minha: {
          situacao: 'confirmado',
          posicoes: ['central'],
          convidadoPor: null,
          conviteAte: null,
        },
      });
      expect(avisados()).toEqual([[ANA, 'partida-confirmada']]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      expect(avisados()).toHaveLength(1);
    });

    it('não vou: a vaga volta, e a página mostra o botão de qualquer pessoa (RN-27)', async () => {
      const vista = await minha.recusarConvite(BIA, CODIGO);
      expect(vista).toMatchObject({ minha: null, vagasRestantes: 2 });
      expect(avisados()).toEqual([]);
    });

    it('no prazo, o convite some da tela e a vaga volta quando o relógio passa', async () => {
      relogio.definir(PRAZO);
      expect((await ver.executar(CODIGO, BIA)).minha).toBeNull();

      await vencer.executar(vencimentos()[0].dados!, relogio.agora());
      expect(await situacaoDe(BIA)).toBe('convite-expirado');
      expect((await ver.executar(CODIGO, ANA)).vagasRestantes).toBe(2);
    });

    it('a tarefa não mexe em quem confirmou, nem na partida que sumiu', async () => {
      await minha.confirmar(BIA, CODIGO, ['central']);
      relogio.definir(PRAZO);
      await vencer.executar(vencimentos()[0].dados!, relogio.agora());
      expect(await situacaoDe(BIA)).toBe('confirmado');
      await vencer.executar({ codigo: 'naoexiste2', pessoaId: BIA }, relogio.agora());
    });

    it('convidado de novo depois do prazo, a tarefa antiga espera o limite novo', async () => {
      const antiga = vencimentos()[0];
      await convites.cancelar(ANA, CODIGO, BIA);
      relogio.definir('2026-12-23T23:30:00Z');
      agenda.tarefas = [];
      await convites.convidar(ANA, CODIGO, [BIA]);
      agenda.tarefas = [];

      await vencer.executar(antiga.dados!, relogio.agora());
      expect(await situacaoDe(BIA)).toBe('convidado');
      expect(vencimentos()).toMatchObject([{ venceEm: new Date('2026-12-24T21:00:00Z') }]);
    });
  });

  describe('cancelar o convite (RN-83)', () => {
    beforeEach(() => convites.convidar(ANA, CODIGO, [BIA]));

    it('libera a vaga e avisa a pessoa, uma vez só', async () => {
      const vista = await convites.cancelar(ANA, CODIGO, BIA);
      await convites.cancelar(ANA, CODIGO, BIA);

      expect(vista).toMatchObject({ convidados: [], vagasRestantes: 2 });
      expect(avisados()).toEqual([[BIA, 'convite-cancelado']]);
      const aviso = { tipo: 'convite-cancelado' as const, codigo: CODIGO };
      expect(await montar.executar(BIA, aviso, relogio.agora())).toMatchObject({
        assunto: 'Seu convite foi cancelado: Vôlei de quadra, qui 24/12 às 20h',
        paragrafos: ['Se quiser jogar, você ainda pode pedir para participar.'],
        botao: { rota: `/p/${CODIGO}` },
      });
    });

    it('convidada de novo antes do envio, a pessoa não recebe o aviso', async () => {
      await convites.cancelar(ANA, CODIGO, BIA);
      await convites.convidar(ANA, CODIGO, [BIA]);
      const aviso = { tipo: 'convite-cancelado' as const, codigo: CODIGO };
      expect(await montar.executar(BIA, aviso, relogio.agora())).toBeNull();
    });

    it('chamar e cancelar sem parar não enche a pessoa de avisos (RN-123)', async () => {
      await convites.cancelar(ANA, CODIGO, BIA);
      for (let i = 0; i < 2; i++) {
        await convites.convidar(ANA, CODIGO, [BIA]);
        await convites.cancelar(ANA, CODIGO, BIA);
      }
      await expect(convites.convidar(ANA, CODIGO, [CAIO, BIA])).rejects.toEqual(
        erro('MUITOS_CONVITES'),
      );
      expect(avisados()).toHaveLength(3);
      expect(await situacaoDe(CAIO)).toBeUndefined();
    });

    it('pedir no meio do caminho não zera a conta dos convites', async () => {
      for (let i = 0; i < 2; i++) {
        await convites.cancelar(ANA, CODIGO, BIA);
        await convites.convidar(ANA, CODIGO, [BIA]);
      }
      await convites.cancelar(ANA, CODIGO, BIA);
      await minha.pedir(BIA, CODIGO, { posicoes: ['central'], mensagem: '' });
      await minha.sair(BIA, CODIGO);
      await expect(convites.convidar(ANA, CODIGO, [BIA])).rejects.toEqual(erro('MUITOS_CONVITES'));
    });

    it('quem recusou sozinho, ou nunca foi convidado, não recebe aviso', async () => {
      await minha.recusarConvite(BIA, CODIGO);
      await convites.cancelar(ANA, CODIGO, BIA);
      await convites.cancelar(ANA, CODIGO, CAIO);
      expect(avisados()).toEqual([]);
    });

    it('o admin que cancela o próprio convite não recebe aviso', async () => {
      await criar({ id: 'outra', codigo: 'outra22222', confirmados: [] });
      await convites.convidar(ANA, 'outra22222', [ANA]);
      await convites.cancelar(ANA, 'outra22222', ANA);
      expect(avisados()).toEqual([]);
    });
  });

  describe('co-organizadores (RN-21 e RN-22)', () => {
    it('entram na organização, e só os admins veem quem são', async () => {
      const vista = await organizacao.adicionar(ANA, CODIGO, BIA);
      expect(vista).toMatchObject({
        souOrganizador: true,
        coOrganizadores: [{ pessoaId: BIA, nome: 'Bia Lima', eu: false }],
      });
      expect(await ver.executar(CODIGO, BIA)).toMatchObject({
        souAdmin: true,
        souOrganizador: false,
        orientacoes: 'Levar água',
        coOrganizadores: [{ nome: 'Bia Lima', eu: true }],
      });
      expect((await ver.executar(CODIGO, CAIO)).coOrganizadores).toBeNull();
    });

    it('os avisos de pedidos chegam a todos os admins', async () => {
      await organizacao.adicionar(ANA, CODIGO, BIA);
      const aviso = { tipo: 'pedidos' as const, codigo: CODIGO };
      await minha.pedir(CAIO, CODIGO, { posicoes: ['central'], mensagem: '' });
      expect(await montar.executar(BIA, aviso, relogio.agora())).not.toBeNull();
      await organizacao.tirar(ANA, CODIGO, BIA);
      expect(await montar.executar(BIA, aviso, relogio.agora())).toBeNull();
    });

    it('quem joga continua com a vaga ao sair da organização (D-109)', async () => {
      await convites.convidar(ANA, CODIGO, [BIA]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      await organizacao.adicionar(ANA, CODIGO, BIA);
      expect(await organizacao.tirar(BIA, CODIGO, BIA)).toMatchObject({
        souAdmin: false,
        souConfirmado: true,
        coOrganizadores: null,
      });
    });

    it('quem não existe é ignorado, e o co-organizador não escolhe outros', async () => {
      expect((await organizacao.adicionar(ANA, CODIGO, 'ninguem')).coOrganizadores).toEqual([]);
      await organizacao.adicionar(ANA, CODIGO, BIA);
      await expect(organizacao.adicionar(BIA, CODIGO, CAIO)).rejects.toEqual(
        erro('SO_O_ORGANIZADOR'),
      );
    });
  });
});
