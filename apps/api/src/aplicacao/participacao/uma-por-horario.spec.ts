import { AgendaFalsa } from '../../../test/fakes/agenda-falsa.js';
import { InscricoesEmMemoria } from '../../../test/fakes/inscricoes-em-memoria.js';
import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { dadosDaPartida, partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SinoEmMemoria } from '../../../test/fakes/sino-em-memoria.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import { SegredosDoNode } from '../../adaptadores/saida/segredos/segredos-do-node.js';
import type { LugarEmPartida } from '../../dominio/participacao/outras.js';
import type { SituacaoDaParticipacao } from '../../dominio/participacao/participacao.js';
import type { Partida } from '../../dominio/partida/partida.js';
import { Avisos, lerAviso } from '../avisos/avisos.js';
import { AvisosDosPedidos } from '../avisos/avisos-dos-pedidos.js';
import { MontarAviso } from '../avisos/montar-aviso.js';
import { CriarPartida } from '../partida/criar-partida.js';
import { VerMeuHorario } from '../partida/ver-meu-horario.js';
import { VerPartida } from '../partida/ver-partida.js';
import { ConvitesDaPartida } from './convites-da-partida.js';
import { MinhaParticipacao } from './minha-participacao.js';
import { PedidosDaPartida } from './pedidos-da-partida.js';

const [ANA, BIA, CAIO] = ['pessoa-1', 'pessoa-2', 'pessoa-3'];
/** A partida da Ana, quinta, 24/12, das 20h às 22h. */
const ESTA = 'abcde23456';
/** As do Caio: uma hora antes, na areia, e no dia seguinte. */
const AREIA = 'areia22222';
const DUPLA = 'dupla22222';
const SEXTA = 'sexta22222';
const PEDIDO = { posicoes: [], mensagem: '' };
const erro = (codigo: string) => expect.objectContaining({ codigo });

describe('Uma partida por horário (RN-35 a RN-37)', () => {
  let relogio: RelogioFalso;
  let agenda: AgendaFalsa;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let convites: ConvitesDaPartida;
  let minha: MinhaParticipacao;
  let pedidos: PedidosDaPartida;
  let criar: CriarPartida;
  let ver: VerPartida;
  let meuHorario: VerMeuHorario;
  let montar: MontarAviso;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    agenda = new AgendaFalsa();
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    const pessoas = new PessoasEmMemoria();
    for (const nome of ['Ana Souza', 'Bia Lima', 'Caio Reis']) {
      await pessoas.criar(pessoaDeTeste({ nome, email: `${nome[0]}@exemplo.com` }));
    }
    await nova({ jeitoDeJogar: 'rodizio' });
    const cedo = new Date('2026-12-24T22:00:00Z');
    const doCaio = { organizadorId: CAIO, confirmados: [], jeitoDeJogar: null, usaLibero: null };
    await nova({ ...doCaio, codigo: AREIA, modalidade: 'areia', formato: '2x2', inicio: cedo });
    await nova({ ...doCaio, codigo: DUPLA, modalidade: 'futevolei', formato: '2x2' });
    await nova({ ...doCaio, codigo: SEXTA, inicio: new Date('2026-12-25T23:00:00Z') });

    const avisos = new Avisos({
      agenda,
      inscricoes: new InscricoesEmMemoria(),
      sino: new SinoEmMemoria(),
      comNotificacao: false,
    });
    const deps = { relogio, agenda, partidas, participacoes, pessoas, avisos };
    const comTransacao = { ...deps, transacao: new TransacaoFalsa() };
    convites = new ConvitesDaPartida(comTransacao);
    minha = new MinhaParticipacao({
      ...comTransacao,
      avisosDosPedidos: new AvisosDosPedidos(deps),
    });
    pedidos = new PedidosDaPartida(comTransacao);
    criar = new CriarPartida({ ...comTransacao, segredos: new SegredosDoNode('s'.repeat(32)) });
    ver = new VerPartida(deps);
    meuHorario = new VerMeuHorario(deps);
    montar = new MontarAviso(deps);
  });

  const nova = ({ codigo = ESTA, ...mudancas }: Partial<Partida>) =>
    partidas.criar(partidaDeTeste({ id: codigo, codigo, ...mudancas }), codigo);
  const estar = (codigo: string, pessoaId: string, situacao: SituacaoDaParticipacao) =>
    participacoes.salvar([
      participacaoDeTeste({
        partidaId: codigo,
        pessoaId,
        situacao,
        posicoes: [],
        desde: relogio.agora(),
        convidadoPor: CAIO,
        convidadoEm: relogio.agora(),
      }),
    ]);
  const situacaoEm = async (codigo: string, pessoaId = BIA) =>
    (await participacoes.da(codigo, pessoaId))?.situacao;
  /** Menos o do convite, que a Bia recebe na preparação dos testes. */
  const avisosPara = (pessoaId: string) =>
    agenda.tarefas
      .filter(({ tipo, dados }) => tipo === 'enviar-email-de-aviso' && dados!.pessoaId === pessoaId)
      .map(({ dados }) => lerAviso(dados!))
      .filter(({ tipo }) => tipo !== 'convidado');
  const codigoDe = (lugar: LugarEmPartida | null) => lugar?.partida.codigo;
  const ocupada = erro('JA_JOGA_NO_HORARIO');

  /** A Bia pediu na areia, foi chamada para o futevôlei e espera vaga na sexta. */
  async function biaEmVarias(): Promise<void> {
    await estar(AREIA, BIA, 'espera');
    await estar(DUPLA, BIA, 'convidado');
    await estar(SEXTA, BIA, 'pendente');
  }
  const SAIU = { [AREIA]: 'cancelado', [DUPLA]: 'convite-recusado', [SEXTA]: 'pendente' };
  const FICOU = { [AREIA]: 'espera', [DUPLA]: 'convidado', [SEXTA]: 'pendente' };
  const ondeEsta = async (pessoaId = BIA) =>
    Object.fromEntries(
      await Promise.all(
        [AREIA, DUPLA, SEXTA].map(async (codigo) => [codigo, await situacaoEm(codigo, pessoaId)]),
      ),
    );

  describe('quem já está confirmado em outra', () => {
    beforeEach(() => estar(AREIA, BIA, 'confirmado'));

    it('não pede para participar, e vê qual é a outra partida (RN-35)', async () => {
      await expect(minha.pedir(BIA, ESTA, PEDIDO)).rejects.toEqual(ocupada);
      expect(await situacaoEm(ESTA)).toBeUndefined();
      const vista = await ver.executar(ESTA, BIA);
      expect(codigoDe(vista.outroJogo)).toBe(AREIA);
    });

    it('não confirma o convite, e o organizador não fica sabendo por quê (D-115)', async () => {
      const daAna = await convites.convidar(ANA, ESTA, [BIA]);
      expect(daAna.outroJogo).toBeNull();
      await expect(minha.confirmar(BIA, ESTA, [])).rejects.toEqual(ocupada);
      expect(await situacaoEm(ESTA)).toBe('convidado');
      expect(codigoDe((await ver.executar(ESTA, BIA)).outroJogo)).toBe(AREIA);

      const depois = await minha.recusarConvite(BIA, ESTA);
      expect(codigoDe(depois.outroJogo)).toBe(AREIA);
    });

    it('cria uma partida no horário só se não for jogar (RN-60 e D-114)', async () => {
      await expect(criar.executar(BIA, dadosDaPartida(), 'chave-1')).rejects.toEqual(ocupada);
      expect(partidas.todas).toHaveLength(4);
      const sem = dadosDaPartida({ organizadorJoga: false, posicoes: [] });
      expect((await criar.executar(BIA, sem, 'chave-1')).souConfirmado).toBe(false);
      expect(await situacaoEm(AREIA)).toBe('confirmado');
    });

    it('o pedido que ainda estava aberto é cancelado, e não aprovado', async () => {
      await estar(ESTA, BIA, 'pendente');
      const { respostas } = await pedidos.aprovar(ANA, ESTA, [BIA]);
      expect(respostas).toMatchObject([{ pessoaId: BIA, situacao: 'cancelado', por: null }]);
      expect(avisosPara(BIA)).toEqual([]);
    });

    it('em outro dia, pede normalmente', async () => {
      await minha.pedir(BIA, SEXTA, PEDIDO);
      expect(await situacaoEm(SEXTA)).toBe('pendente');
      const quando = { data: '2026-12-25', hora: '20:00', duracaoMin: 120 };
      const { joga, sai } = await meuHorario.executar(BIA, quando);
      expect([joga, sai.map(codigoDe)]).toEqual([null, [SEXTA]]);
    });
  });

  it('quem não está confirmado pede em várias no mesmo horário (RN-36)', async () => {
    await minha.pedir(BIA, AREIA, PEDIDO);
    await minha.pedir(BIA, ESTA, PEDIDO);
    expect([await situacaoEm(AREIA), await situacaoEm(ESTA)]).toEqual(['pendente', 'pendente']);
  });

  describe('ao ser confirmada, sai das outras no mesmo horário (RN-37)', () => {
    beforeEach(biaEmVarias);

    it('na aprovação, com um aviso só', async () => {
      await estar(ESTA, BIA, 'pendente');
      await pedidos.aprovar(ANA, ESTA, [BIA]);

      expect(await ondeEsta()).toEqual(SAIU);
      expect(avisosPara(BIA)).toEqual([
        { tipo: 'confirmado', codigo: ESTA, saiuDe: [AREIA, DUPLA] },
      ]);
      expect(await montar.executar(BIA, avisosPara(BIA)[0], relogio.agora())).toMatchObject({
        titulo: 'Sua vaga está confirmada',
        paragrafos: [
          'Local: Arena Exemplo, Rua Exemplo, 123.',
          'As orientações do jogo estão na página da partida.',
          'Por ser no mesmo horário, você saiu de: Vôlei de areia, qui 24/12 às 19h; Futevôlei, qui 24/12 às 20h.',
        ],
      });
    });

    it('ao confirmar como fixo', async () => {
      await convites.convidar(ANA, ESTA, [BIA]);
      const antes = await ver.executar(ESTA, BIA);
      expect(antes.vaiSairDe.map(codigoDe)).toEqual([AREIA, DUPLA]);
      expect(antes.outroJogo).toBeNull();

      const vista = await minha.confirmar(BIA, ESTA, []);
      expect(vista).toMatchObject({ souConfirmado: true, vaiSairDe: [] });
      expect(await ondeEsta()).toEqual(SAIU);
      expect(avisosPara(BIA)).toEqual([
        { tipo: 'saiu-das-outras', codigo: ESTA, saiuDe: [AREIA, DUPLA] },
      ]);
      expect(await montar.executar(BIA, avisosPara(BIA)[0], relogio.agora())).toMatchObject({
        assunto:
          'Você saiu de 2 partidas: Vôlei de areia, qui 24/12 às 19h; Futevôlei, qui 24/12 às 20h',
        paragrafos: [
          'Você está confirmado em Vôlei de quadra, qui 24/12 às 20h, no mesmo horário.',
        ],
        botao: { rota: `/p/${ESTA}` },
      });
    });

    it('ao criar uma partida e jogar (RN-60)', async () => {
      const quando = { data: '2026-12-24', hora: '20:30', duracaoMin: 60 };
      const antes = await meuHorario.executar(BIA, quando);
      expect(antes.joga).toBeNull();
      expect(antes.sai.map(codigoDe)).toEqual([AREIA, DUPLA]);

      const criada = await criar.executar(BIA, dadosDaPartida({ hora: '20:30' }), 'chave-1');
      expect(await ondeEsta()).toEqual(SAIU);
      expect(avisosPara(BIA)).toEqual([
        { tipo: 'saiu-das-outras', codigo: criada.partida.codigo, saiuDe: [AREIA, DUPLA] },
      ]);
      await criar.executar(BIA, dadosDaPartida({ hora: '20:30' }), 'chave-1');
      expect(avisosPara(BIA)).toHaveLength(1);
    });

    it('uma partida só, e o aviso diz qual', async () => {
      await minha.sair(BIA, AREIA);
      await convites.convidar(ANA, ESTA, [BIA]);
      await minha.confirmar(BIA, ESTA, []);
      expect(await montar.executar(BIA, avisosPara(BIA)[0], relogio.agora())).toMatchObject({
        assunto: 'Você saiu de 1 partida: Futevôlei, qui 24/12 às 20h',
      });
    });
  });

  describe('não sai de nenhuma', () => {
    beforeEach(biaEmVarias);

    it('quem é aprovada para a lista de espera', async () => {
      await nova({ codigo: 'cheia22222', vagas: 2, minimo: 2, confirmados: [] });
      await estar('cheia22222', ANA, 'confirmado');
      await estar('cheia22222', CAIO, 'confirmado');
      await estar('cheia22222', BIA, 'pendente');
      await pedidos.aprovar(ANA, 'cheia22222', [BIA]);
      expect(await ondeEsta()).toEqual(FICOU);
      expect(avisosPara(BIA)).toEqual([{ tipo: 'espera', codigo: 'cheia22222' }]);
    });

    it('quem cria sem jogar (D-114)', async () => {
      await criar.executar(BIA, dadosDaPartida({ organizadorJoga: false, posicoes: [] }), 'k');
      expect(await ondeEsta()).toEqual(FICOU);
      expect(avisosPara(BIA)).toEqual([]);
    });

    it('quem só muda a posição, ou confirma numa partida de outro horário', async () => {
      const manha = new Date('2026-12-24T11:00:00Z');
      await nova({ codigo: 'manha22222', inicio: manha, prazoParaFechar: manha });
      await convites.convidar(ANA, 'manha22222', [BIA]);
      await minha.confirmar(BIA, 'manha22222', ['central']);
      await minha.mudarPosicao(BIA, 'manha22222', ['oposto']);
      expect(await ondeEsta()).toEqual(FICOU);
      expect(avisosPara(BIA)).toEqual([]);
    });
  });

  it('quem saiu pode pedir de novo quando o horário vaga', async () => {
    await estar(AREIA, BIA, 'pendente');
    await convites.convidar(ANA, ESTA, [BIA]);
    await minha.confirmar(BIA, ESTA, []);
    await estar(ESTA, BIA, 'cancelado');
    await minha.pedir(BIA, AREIA, PEDIDO);
    expect(await situacaoEm(AREIA)).toBe('pendente');
  });

  it('a página não fala do horário para quem já está na partida, organiza ou não entrou', async () => {
    await estar(AREIA, BIA, 'confirmado');
    await estar(AREIA, ANA, 'pendente');
    await estar(ESTA, BIA, 'recusado');
    for (const quem of [ANA, BIA, null]) {
      expect(await ver.executar(ESTA, quem)).toMatchObject({ outroJogo: null, vaiSairDe: [] });
    }
  });

  it('o horário que ainda não serve é recusado com a regra da criação', async () => {
    const quando = { data: '2026-12-24', hora: '20:00', duracaoMin: 120 };
    const ler = (mudancas: Partial<typeof quando>) =>
      meuHorario.executar(BIA, { ...quando, ...mudancas });
    await expect(ler({ data: '2026-02-30' })).rejects.toEqual(erro('HORARIO_INVALIDO'));
    await expect(ler({ data: '2026-12-18' })).rejects.toEqual(erro('HORARIO_PASSADO'));
    await expect(ler({ duracaoMin: 5 })).rejects.toEqual(erro('DURACAO_INVALIDA'));
  });
});
