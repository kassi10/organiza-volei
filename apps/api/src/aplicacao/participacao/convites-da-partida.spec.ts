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
import type { Partida } from '../../dominio/partida/partida.js';
import { Avisos, lerAviso } from '../avisos/avisos.js';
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
  let pessoas: PessoasEmMemoria;
  let agenda: AgendaFalsa;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let convites: ConvitesDaPartida;
  let minha: MinhaParticipacao;
  let pedidos: PedidosDaPartida;
  let organizacao: OrganizacaoDaPartida;
  let vencer: VencerConvite;
  let ver: VerPartida;
  let sino: SinoEmMemoria;
  let montar: MontarAviso;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    agenda = new AgendaFalsa();
    sino = new SinoEmMemoria();
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    pessoas = new PessoasEmMemoria();
    for (const nome of ['Ana Souza', 'Bia Lima', 'Caio Reis', 'Duda Melo']) {
      await pessoas.criar(pessoaDeTeste({ nome, email: `${nome[0]}@exemplo.com` }));
    }
    await criar({ vagas: 3, minimo: 2 });

    const avisos = new Avisos({
      agenda,
      inscricoes: new InscricoesEmMemoria(),
      sino,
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
  const criarPessoaNova = () =>
    pessoas.criar(pessoaDeTeste({ nome: 'Eva Luz', email: 'eva@exemplo.com' }));
  const situacaoDe = async (pessoaId: string) =>
    (await participacoes.da('partida-1', pessoaId))?.situacao;
  const avisados = () =>
    agenda.tarefas
      .filter(({ tipo }) => tipo === 'enviar-email-de-aviso')
      .map(({ dados }) => [dados!.pessoaId, dados!.aviso]);
  const avisadosDepoisDoConvite = () => avisados().filter(([, aviso]) => aviso !== 'convidado');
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

    it('avisa cada pessoa uma vez, com o prazo para responder (RN-26)', async () => {
      await convites.convidar(ANA, CODIGO, [BIA, CAIO]);
      await convites.convidar(ANA, CODIGO, [BIA]);

      expect(avisados()).toEqual([
        [BIA, 'convidado'],
        [CAIO, 'convidado'],
      ]);
      const aviso = { tipo: 'convidado' as const, codigo: CODIGO };
      expect(await montar.executar(BIA, aviso, relogio.agora())).toMatchObject({
        assunto: 'Você recebeu um convite para jogar: Vôlei de quadra, qui 24/12 às 20h',
        paragrafos: [
          expect.stringMatching(/^Local/),
          'Sua vaga está guardada até qua 23/12 às 20h. Abra a partida e diga se você vai.',
        ],
        botao: { texto: 'Responder ao convite', rota: `/p/${CODIGO}` },
        valeAte: new Date(PRAZO),
      });
    });

    it('quem já respondeu, foi cancelado ou perdeu o prazo não recebe o aviso', async () => {
      const aviso = { tipo: 'convidado' as const, codigo: CODIGO };
      await convites.convidar(ANA, CODIGO, [BIA, CAIO]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      await convites.cancelar(ANA, CODIGO, CAIO);
      expect(await montar.executar(BIA, aviso, relogio.agora())).toBeNull();
      expect(await montar.executar(CAIO, aviso, relogio.agora())).toBeNull();

      await convites.convidar(ANA, CODIGO, [DUDA]);
      expect(await montar.executar(DUDA, aviso, new Date(PRAZO))).toBeNull();
    });

    it('o admin que convida a si mesmo não recebe aviso', async () => {
      await criar({ id: 'outra', codigo: 'outra22222', confirmados: [] });
      await convites.convidar(ANA, 'outra22222', [ANA, BIA]);
      expect(avisados()).toEqual([[BIA, 'convidado']]);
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
      expect(avisadosDepoisDoConvite()).toEqual([[ANA, 'partida-confirmada']]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      expect(avisadosDepoisDoConvite()).toHaveLength(1);
    });

    it('não vou: a vaga volta, e a página mostra o botão de qualquer pessoa (RN-27)', async () => {
      const vista = await minha.recusarConvite(BIA, CODIGO);
      expect(vista).toMatchObject({ minha: null, vagasRestantes: 2 });
      expect(avisadosDepoisDoConvite()).toEqual([[ANA, 'vaga-aberta']]);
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

  it('quem aceita o convite aparece no sino dos admins, sem e-mail (RN-133)', async () => {
    await convites.convidar(ANA, CODIGO, [BIA]);
    agenda.tarefas = [];
    await minha.confirmar(BIA, CODIGO, ['central']);
    await minha.confirmar(BIA, CODIGO, ['central']);
    // Com a Bia, a partida atinge o mínimo.
    expect(sino.resumo().slice(1)).toEqual([
      [ANA, 'aceitou', BIA],
      [ANA, 'partida-confirmada', null],
    ]);
    expect(avisados()).toEqual([[ANA, 'partida-confirmada']]);
  });

  describe('cancelar o convite (RN-83)', () => {
    beforeEach(() => convites.convidar(ANA, CODIGO, [BIA]));

    it('libera a vaga, não avisa a pessoa, e o convite sai do sino dela (RN-83)', async () => {
      expect(sino.resumo()).toEqual([[BIA, 'convidado', null]]);
      const vista = await convites.cancelar(ANA, CODIGO, BIA);

      expect(vista).toMatchObject({ convidados: [], vagasRestantes: 2 });
      expect(avisadosDepoisDoConvite()).toEqual([]);
      expect(sino.todas).toEqual([]);
      const convite = { tipo: 'convidado' as const, codigo: CODIGO };
      expect(await montar.executar(BIA, convite, relogio.agora())).toBeNull();
    });

    it('chamar e cancelar sem parar tem limite (RN-123)', async () => {
      await convites.cancelar(ANA, CODIGO, BIA);
      for (let i = 0; i < 2; i++) {
        await convites.convidar(ANA, CODIGO, [BIA]);
        await convites.cancelar(ANA, CODIGO, BIA);
      }
      await expect(convites.convidar(ANA, CODIGO, [CAIO, BIA])).rejects.toEqual(
        erro('MUITOS_CONVITES'),
      );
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
      expect(avisadosDepoisDoConvite()).toEqual([[ANA, 'vaga-aberta']]);
    });

    it('o admin que cancela o próprio convite não recebe aviso', async () => {
      await criar({ id: 'outra', codigo: 'outra22222', confirmados: [] });
      await convites.convidar(ANA, 'outra22222', [ANA]);
      await convites.cancelar(ANA, 'outra22222', ANA);
      expect(avisadosDepoisDoConvite()).toEqual([]);
    });
  });

  describe('desistir (RN-47 a RN-49 e RN-78 a RN-82)', () => {
    const jogar = async (...ids: string[]) => {
      for (const id of ids) {
        await convites.convidar(ANA, CODIGO, [id]);
        await minha.confirmar(id, CODIGO, ['central']);
      }
      agenda.tarefas = [];
    };

    it('libera a vaga e conta aos admins, com o nome só no e-mail (RN-80)', async () => {
      await jogar(BIA);
      const vista = await minha.desistir(BIA, CODIGO, '');
      expect(vista).toMatchObject({ souConfirmado: false, minha: null, vagasRestantes: 2 });
      expect(participacoes.desistencias).toEqual([]);
      expect(avisados()).toEqual([[ANA, 'vaga-aberta']]);
      const aviso = lerAviso(agenda.tarefas[0].dados!);
      expect(await montar.executar(ANA, aviso, relogio.agora())).toMatchObject({
        titulo: 'Um jogador desistiu',
        jogo: 'Vôlei de quadra, qui 24/12 às 20h',
        paragrafos: [
          'Bia Lima desistiu.',
          'A vaga está aberta. Compartilhe o link de novo no grupo.',
        ],
      });
      await minha.desistir(BIA, CODIGO, '');
      expect(avisados()).toHaveLength(1);
    });

    it('depois do prazo fica guardado, mesmo que a pessoa volte (RN-79)', async () => {
      await jogar(BIA);
      relogio.definir('2026-12-24T12:00:00Z');
      await minha.desistir(BIA, CODIGO, ' torci o tornozelo ');
      await minha.pedir(BIA, CODIGO, { posicoes: ['central'], mensagem: '' });
      await pedidos.aprovar(ANA, CODIGO, [BIA]);
      expect(await situacaoDe(BIA)).toBe('confirmado');
      expect(participacoes.desistencias).toEqual([
        {
          pessoaId: BIA,
          partidaId: 'partida-1',
          desistiuEm: relogio.agora(),
          justificativa: 'torci o tornozelo',
        },
      ]);
    });

    it('justificativa longa demais não deixa a pessoa pela metade', async () => {
      await jogar(BIA);
      relogio.definir('2026-12-24T12:00:00Z');
      await expect(minha.desistir(BIA, CODIGO, 'a'.repeat(201))).rejects.toEqual(
        erro('TEXTO_LONGO'),
      );
      expect(await situacaoDe(BIA)).toBe('confirmado');
    });

    it('o organizador passa a organização e sai de vez (RN-81)', async () => {
      await jogar(BIA, CAIO);
      await organizacao.adicionar(ANA, CODIGO, CAIO);
      expect(await ver.executar(CODIGO, ANA)).toMatchObject({ quemAssume: 'Caio Reis' });
      expect(await ver.executar(CODIGO, CAIO)).toMatchObject({ quemAssume: null });

      const vista = await minha.desistir(ANA, CODIGO, '');
      expect(vista).toMatchObject({ souAdmin: false, organizador: 'Caio Reis' });
      expect(await ver.executar(CODIGO, CAIO)).toMatchObject({
        souOrganizador: true,
        coOrganizadores: [],
      });
      expect(avisados()).toEqual([[CAIO, 'nova-organizacao']]);
      const aviso = lerAviso(agenda.tarefas[0].dados!);
      expect(await montar.executar(CAIO, aviso, relogio.agora())).toMatchObject({
        titulo: 'Agora você organiza este jogo',
        paragrafos: [expect.any(String), 'Ana Souza desistiu.', expect.any(String)],
      });
    });

    it('os outros admins sabem quem assumiu', async () => {
      await jogar(BIA);
      await organizacao.adicionar(ANA, CODIGO, BIA);
      await organizacao.adicionar(ANA, CODIGO, CAIO);
      await minha.desistir(ANA, CODIGO, '');
      expect(avisados()).toEqual([
        [CAIO, 'vaga-aberta'],
        [BIA, 'nova-organizacao'],
      ]);
      const aviso = lerAviso(agenda.tarefas[0].dados!);
      const { paragrafos } = (await montar.executar(CAIO, aviso, relogio.agora()))!;
      expect(paragrafos).toContain('Bia Lima assumiu a organização.');
    });

    it('sem ninguém para assumir, nada muda', async () => {
      expect((await ver.executar(CODIGO, ANA)).quemAssume).toBeNull();
      await expect(minha.desistir(ANA, CODIGO, '')).rejects.toEqual(erro('NINGUEM_PARA_ASSUMIR'));
      expect(await situacaoDe(ANA)).toBe('confirmado');
    });

    it('o co-organizador deixa só a vaga (RN-82)', async () => {
      await jogar(BIA);
      await organizacao.adicionar(ANA, CODIGO, BIA);
      const vista = await minha.desistir(BIA, CODIGO, '');
      expect(vista).toMatchObject({ souAdmin: true, souConfirmado: false });
    });
  });

  describe('remover (RN-22, RN-68 e RN-84)', () => {
    beforeEach(async () => {
      await convites.convidar(ANA, CODIGO, [BIA]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      agenda.tarefas = [];
    });

    it('a pessoa recebe um aviso sem motivo, e não pode pedir de novo', async () => {
      const vista = await convites.remover(ANA, CODIGO, BIA);
      expect(vista).toMatchObject({ quantosConfirmados: 1, vagasRestantes: 2 });
      await convites.remover(ANA, CODIGO, BIA);
      expect(avisados()).toEqual([[BIA, 'removido']]);
      const aviso = { tipo: 'removido' as const, codigo: CODIGO };
      expect(await montar.executar(BIA, aviso, relogio.agora())).toMatchObject({
        assunto: 'Você não está mais na partida: Vôlei de quadra, qui 24/12 às 20h',
        paragrafos: [],
        botao: { rota: '/jogos' },
      });
      expect((await ver.executar(CODIGO, BIA)).minha?.situacao).toBe('recusado');
    });

    it('o organizador tira o co-organizador da partida e da organização', async () => {
      await organizacao.adicionar(ANA, CODIGO, BIA);
      expect(await convites.remover(ANA, CODIGO, BIA)).toMatchObject({ coOrganizadores: [] });
    });

    it('só o admin vê quem pode remover', async () => {
      expect((await ver.executar(CODIGO, ANA)).confirmados).toMatchObject([
        { pessoaId: ANA, eu: true, podeRemover: false },
        { pessoaId: BIA, eu: false, podeRemover: true },
      ]);
      expect((await ver.executar(CODIGO, BIA)).confirmados).toMatchObject([
        { pessoaId: null, eu: false, podeRemover: false },
        { pessoaId: null, eu: true, podeRemover: false },
      ]);
    });
  });

  describe('oferecer a vaga (D-122)', () => {
    beforeEach(async () => {
      await convites.convidar(ANA, CODIGO, [BIA]);
      await minha.confirmar(BIA, CODIGO, ['central']);
      await participacoes.salvar([
        participacaoDeTeste({ pessoaId: CAIO, situacao: 'espera' }),
        participacaoDeTeste({
          pessoaId: DUDA,
          situacao: 'espera',
          pedidoEm: new Date('2026-12-19T14:00:00Z'),
        }),
      ]);
      agenda.tarefas = [];
    });

    it('só o admin vê a fila', async () => {
      expect((await ver.executar(CODIGO, ANA)).fila).toEqual([
        { pessoaId: CAIO, nome: 'Caio Reis', eu: false, podeRemover: true },
        { pessoaId: DUDA, nome: 'Duda Melo', eu: false, podeRemover: true },
      ]);
      expect((await ver.executar(CODIGO, CAIO)).fila).toBeNull();
    });

    it('avisa quem é o próximo, chama, e a pessoa confirma', async () => {
      await minha.desistir(BIA, CODIGO, '');
      const saiu = lerAviso(agenda.tarefas[0].dados!);
      expect((await montar.executar(ANA, saiu, relogio.agora()))!.paragrafos[1]).toContain(
        'Caio Reis',
      );

      agenda.tarefas = [];
      await convites.oferecer(ANA, CODIGO, CAIO);
      await convites.oferecer(ANA, CODIGO, CAIO);
      expect(avisados()).toEqual([[CAIO, 'convidado']]);
      expect(vencimentos()).toHaveLength(1);
      const aviso = { tipo: 'convidado' as const, codigo: CODIGO };
      expect(await montar.executar(CAIO, aviso, relogio.agora())).toMatchObject({
        titulo: 'Abriu uma vaga para você',
      });
      await expect(convites.oferecer(ANA, CODIGO, BIA)).rejects.toEqual(erro('FILA_MUDOU'));
      const vista = await minha.confirmar(CAIO, CODIGO, ['central']);
      expect(vista.souConfirmado).toBe(true);
    });

    it('cancelada, a pessoa volta para o lugar dela, sem aviso', async () => {
      await convites.oferecer(ANA, CODIGO, CAIO);
      expect(sino.todas.at(-1)).toMatchObject({ pessoaId: CAIO, dados: { oferta: true } });
      agenda.tarefas = [];
      const { fila } = await convites.cancelar(ANA, CODIGO, CAIO);
      expect(fila!.map(({ pessoaId }) => pessoaId)).toEqual([CAIO, DUDA]);
      expect(avisados()).toEqual([]);
      expect(sino.resumo()).not.toContainEqual([CAIO, 'convidado', null]);
    });

    it('sem resposta até o prazo, sai da fila e os admins sabem', async () => {
      await convites.oferecer(ANA, CODIGO, CAIO);
      const [fim] = vencimentos();
      agenda.tarefas = [];
      relogio.definir(PRAZO);
      await vencer.executar(fim.dados!, relogio.agora());
      expect(await situacaoDe(CAIO)).toBe('convite-expirado');
      expect(avisados()).toEqual([[ANA, 'vaga-aberta']]);
    });

    it('ninguém passa na frente da fila: nem aprovado, nem fixo', async () => {
      await criarPessoaNova();
      await participacoes.salvar([participacaoDeTeste({ pessoaId: 'pessoa-5' })]);
      const { respostas } = await pedidos.aprovar(ANA, CODIGO, ['pessoa-5']);
      expect(respostas).toMatchObject([{ situacao: 'espera' }]);
      await minha.desistir(BIA, CODIGO, '');
      await expect(convites.convidar(ANA, CODIGO, [BIA])).rejects.toEqual(erro('VAGAS_DA_FILA'));
    });

    it('remover alguém da fila não abre vaga', async () => {
      const { fila } = await convites.remover(ANA, CODIGO, CAIO);
      expect(fila!.map(({ pessoaId }) => pessoaId)).toEqual([DUDA]);
      expect(avisados()).toEqual([[CAIO, 'removido']]);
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
