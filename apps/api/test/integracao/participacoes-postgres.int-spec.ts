import { sql } from 'drizzle-orm';
import { EmailsDeAvisoPostgres } from '../../src/adaptadores/saida/postgres/emails-de-aviso-postgres.js';
import { ParticipacoesPostgres } from '../../src/adaptadores/saida/postgres/participacoes-postgres.js';
import { PartidasPostgres } from '../../src/adaptadores/saida/postgres/partidas-postgres.js';
import { PessoasPostgres } from '../../src/adaptadores/saida/postgres/pessoas-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import type { Participacao } from '../../src/dominio/participacao/participacao.js';
import type { Partida } from '../../src/dominio/partida/partida.js';
import { participacaoDeTeste } from '../fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../fakes/partida-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const AGORA = new Date('2026-12-19T15:00:00Z');
const DEPOIS = new Date('2026-12-19T16:00:00Z');

describe('Participações com o Postgres', () => {
  const segredos = new SegredosDoNode('s'.repeat(32));
  let teste: BancoDeTeste;
  let partidas: PartidasPostgres;
  let participacoes: ParticipacoesPostgres;
  let pessoas: PessoasPostgres;
  let ana: string;
  let bia: string;
  let caio: string;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    partidas = new PartidasPostgres(teste.banco);
    participacoes = new ParticipacoesPostgres(teste.banco);
    pessoas = new PessoasPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
    const criar = async (nome: string) =>
      (await pessoas.criar(pessoaDeTeste({ nome, email: `${nome}@exemplo.com` })))!.id;
    ana = await criar('ana');
    bia = await criar('bia');
    caio = await criar('caio');
  });

  async function nova(mudancas: Partial<Partida> = {}): Promise<Partida> {
    const partida = partidaDeTeste({
      id: segredos.novoId(),
      codigo: segredos.codigoDoLink(),
      organizadorId: ana,
      confirmados: [],
      ...mudancas,
    });
    await partidas.criar(partida, segredos.novoId());
    return partida;
  }

  const pedido = (partida: Partida, pessoaId: string, mudancas: Partial<Participacao> = {}) =>
    participacaoDeTeste({ partidaId: partida.id, pessoaId, ...mudancas });

  it('a participação volta igual, e salvar de novo muda a mesma', async () => {
    const partida = await nova();
    const cheia = pedido(partida, bia, {
      situacao: 'recusado',
      mensagem: 'Sou amiga do "Bruno"',
      motivo: 'nivel',
      respondidoPor: ana,
      respondidoEm: AGORA,
    });
    await participacoes.salvar([pedido(partida, bia), pedido(partida, caio)]);
    await participacoes.salvar([cheia]);

    expect(await participacoes.da(partida.id, bia)).toEqual(cheia);
    expect(await participacoes.da(partida.id, caio)).toEqual(pedido(partida, caio));
    expect(await participacoes.da(partida.id, ana)).toBeNull();
    await participacoes.salvar([]);
  });

  it('só quem está confirmado ocupa vaga e aparece na partida', async () => {
    const partida = await nova();
    await participacoes.salvar([
      pedido(partida, bia),
      pedido(partida, caio, { situacao: 'confirmado', desde: AGORA }),
    ]);

    expect((await partidas.porCodigo(partida.codigo))?.confirmados).toEqual([
      { pessoaId: caio, posicoes: ['central'], desde: AGORA },
    ]);
  });

  it('busca pela situação, na ordem do pedido, com desempate pelo id', async () => {
    const [uma, outra, terceira] = [await nova(), await nova(), await nova()];
    const cedo = new Date('2026-12-19T10:00:00Z');
    await participacoes.salvar([
      pedido(uma, bia),
      pedido(uma, caio, { pedidoEm: cedo }),
      pedido(outra, bia, { situacao: 'espera', pedidoEm: AGORA }),
      pedido(outra, caio, { situacao: 'cancelado' }),
      pedido(terceira, bia),
    ]);

    const achadas = await participacoes.nasPartidas([uma.id, outra.id], ['pendente', 'espera']);
    expect(achadas.map(({ partidaId, pessoaId }) => [partidaId, pessoaId])).toEqual([
      [uma.id, caio],
      [uma.id, bia],
      [outra.id, bia],
    ]);
    expect(await participacoes.nasPartidas([], ['pendente'])).toEqual([]);

    await participacoes.salvar([pedido(uma, caio)]);
    const empatadas = await participacoes.nasPartidas([uma.id], ['pendente']);
    expect(empatadas.map(({ pessoaId }) => pessoaId)).toEqual([bia, caio].toSorted());
  });

  it('busca as de uma pessoa em várias partidas', async () => {
    const [uma, outra] = [await nova(), await nova()];
    await participacoes.salvar([pedido(uma, bia), pedido(outra, caio)]);

    const daBia = await participacoes.daPessoa(bia, [uma.id, outra.id]);
    expect([...daBia.keys()]).toEqual([uma.id]);
    expect(await participacoes.daPessoa(bia, [])).toEqual(new Map());
  });

  it('conta os pedidos da pessoa desde uma hora, e apaga os antigos (RN-122)', async () => {
    const [uma, outra] = [await nova(), await nova()];
    const ha = (horas: number) => new Date(AGORA.getTime() - horas * 60 * 60_000);
    await participacoes.registrarPedido(bia, uma.id, ha(49));
    await participacoes.registrarPedido(caio, uma.id, ha(49));
    await participacoes.registrarPedido(bia, outra.id, ha(24));
    await participacoes.registrarPedido(bia, uma.id, ha(1));
    await participacoes.registrarPedido(bia, uma.id, AGORA);

    expect(await participacoes.pedidosFeitos(bia, ha(24))).toEqual([uma.id, uma.id]);
    expect(await participacoes.pedidosFeitos(bia, ha(100))).toHaveLength(3);
    expect(await participacoes.pedidosFeitos(caio, ha(100))).toEqual([uma.id]);
  });

  it('Minhas partidas: quem espera resposta vê até o jogo começar, e quem saiu não vê', async () => {
    const porSituacao = new Map<string, Partida>();
    for (const situacao of ['pendente', 'espera', 'confirmado', 'recusado', 'cancelado'] as const) {
      const partida = await nova();
      porSituacao.set(partida.id, partida);
      await participacoes.salvar([pedido(partida, bia, { situacao, desde: AGORA })]);
    }
    const situacoesDe = async (achadas: Partida[]) => {
      const ids = achadas.map(({ id }) => id);
      const minhas = await participacoes.daPessoa(bia, ids);
      return ids.map((id) => String(minhas.get(id)?.situacao)).toSorted();
    };
    const { inicio } = [...porSituacao.values()][0];
    const depois = (minutos: number) => new Date(inicio.getTime() + minutos * 60_000);

    const antes = await partidas.proximasDe(bia, AGORA, 50);
    expect(await situacoesDe(antes)).toEqual(['confirmado', 'espera', 'pendente']);
    expect(await situacoesDe(await partidas.proximasDe(bia, inicio, 50))).toEqual(['confirmado']);
    expect(await situacoesDe(await partidas.anterioresDe(bia, depois(121), 50))).toEqual([
      'confirmado',
    ]);
  });

  it('travar a partida faz a segunda ação esperar a primeira terminar', async () => {
    const partida = await nova();
    const ordem: string[] = [];
    let soltar = () => {};
    const segurando = new Promise<void>((resolver) => (soltar = resolver));

    const primeira = teste.banco.emTransacao(async () => {
      await partidas.travar(partida.codigo);
      ordem.push('primeira travou');
      await segurando;
      await participacoes.salvar([pedido(partida, bia, { situacao: 'confirmado', desde: AGORA })]);
      ordem.push('primeira salvou');
    });
    await vi.waitFor(() => expect(ordem).toEqual(['primeira travou']));
    const segunda = teste.banco.emTransacao(async () => {
      const lida = await partidas.travar(partida.codigo);
      ordem.push(`segunda viu ${lida?.confirmados.length}`);
    });
    await new Promise((seguir) => setTimeout(seguir, 200));
    soltar();
    await Promise.all([primeira, segunda]);

    expect(ordem).toEqual(['primeira travou', 'primeira salvou', 'segunda viu 1']);
    expect(await partidas.travar('naoexiste2')).toBeNull();
  });

  it('travar a pessoa não segura quem só escreve que ela respondeu', async () => {
    const partida = await nova();
    await participacoes.salvar([pedido(partida, bia)]);
    let soltar = () => {};
    const segurando = new Promise<void>((resolver) => (soltar = resolver));
    const travada = vi.fn();
    const outraAcaoDaAna = teste.banco.emTransacao(async () => {
      await pessoas.travar(ana);
      travada();
      await segurando;
    });
    await vi.waitFor(() => expect(travada).toHaveBeenCalled());

    const salvou = participacoes
      .salvar([pedido(partida, bia, { situacao: 'recusado', respondidoPor: ana })])
      .then(() => 'salvou');
    const esperou = new Promise((seguir) => setTimeout(seguir, 1000, 'esperou'));
    const resultado = await Promise.race([salvou, esperou]);
    soltar();
    await Promise.all([outraAcaoDaAna, salvou]);

    expect(resultado).toBe('salvou');
  });

  it('conta os jogos cumpridos: terminados, com o mínimo e com a pessoa confirmada (D-101)', async () => {
    const inicio = new Date('2026-12-19T13:00:00Z'); // Termina às 15h, que é agora.
    const jogo = async (mudancas: Partial<Partida>, ...confirmados: string[]) => {
      const partida = await nova({ inicio, minimo: 2, ...mudancas });
      await participacoes.salvar(
        confirmados.map((quem) => pedido(partida, quem, { situacao: 'confirmado', desde: AGORA })),
      );
      return partida;
    };
    const cumprido = await jogo({}, ana, bia);
    await participacoes.salvar([pedido(cumprido, caio, { situacao: 'espera' })]);
    await jogo({}, ana, bia);
    await jogo({}, bia);
    await jogo({ duracaoMin: 121 }, ana, bia);

    expect(await participacoes.jogosCumpridos([bia, caio], AGORA)).toEqual(new Map([[bia, 2]]));
    expect(await participacoes.jogosCumpridos([], AGORA)).toEqual(new Map());
  });

  it('guarda quando os admins foram avisados e lembrados, um sem mexer no outro', async () => {
    const { id, codigo } = await nova();
    expect(await partidas.avisosDosPedidos(id)).toEqual({ avisadosEm: null, lembradosEm: null });

    await partidas.marcarAvisosDosPedidos(id, { avisadosEm: AGORA });
    await partidas.marcarAvisosDosPedidos(id, { lembradosEm: DEPOIS });

    expect(await partidas.avisosDosPedidos(id)).toEqual({ avisadosEm: AGORA, lembradosEm: DEPOIS });
    expect(Object.keys((await partidas.porCodigo(codigo))!)).not.toContain('pedidosAvisadosEm');
  });

  it('conta os e-mails de aviso, e esquece os de dias atrás (D-100)', async () => {
    const emails = new EmailsDeAvisoPostgres(teste.banco);
    const horasAtras = (horas: number) => new Date(AGORA.getTime() - horas * 60 * 60_000);
    for (const horas of [72, 24, 23, 0]) {
      await emails.registrar(horasAtras(horas));
    }
    expect(await emails.quantosDesde(horasAtras(24))).toBe(2);
    expect(await emails.quantosDesde(horasAtras(1000))).toBe(3);
  });

  it('o banco recusa uma situação que não existe, e um confirmado sem data', async () => {
    const partida = await nova();
    await participacoes.salvar([pedido(partida, bia)]);
    const mudar = (conta: string) =>
      teste.banco.atual().execute(sql.raw(`UPDATE participacoes SET ${conta}`));

    await expect(mudar(`situacao = 'outra'`)).rejects.toThrow();
    await expect(mudar(`situacao = 'confirmado'`)).rejects.toThrow();
    await mudar(`situacao = 'confirmado', desde = now()`);
  });
});
