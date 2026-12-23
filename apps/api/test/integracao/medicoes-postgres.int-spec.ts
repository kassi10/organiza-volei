import { randomUUID } from 'node:crypto';
import { participacoes } from '../../src/adaptadores/saida/postgres/esquema/participacoes.js';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { sessoes } from '../../src/adaptadores/saida/postgres/esquema/sessoes.js';
import { MedicoesPostgres } from '../../src/adaptadores/saida/postgres/medicoes-postgres.js';
import { PartidasPostgres } from '../../src/adaptadores/saida/postgres/partidas-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import type { Janela } from '../../src/aplicacao/portas/medicoes.js';
import type { SituacaoDaParticipacao } from '../../src/dominio/participacao/participacao.js';
import { partidaDeTeste } from '../fakes/partida-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const AGORA = new Date('2026-12-19T12:00:00Z');
const MINUTO = 60 * 1000;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;
const antes = (ms: number) => new Date(AGORA.getTime() - ms);
const SEMANA: Janela = { de: antes(7 * DIA), ate: null };
const ANTERIOR: Janela = { de: antes(14 * DIA), ate: antes(7 * DIA) };

describe('Medições com o Postgres', () => {
  const segredos = new SegredosDoNode('s'.repeat(32));
  let teste: BancoDeTeste;
  let medicoes: MedicoesPostgres;
  let partidas: PartidasPostgres;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    medicoes = new MedicoesPostgres(teste.banco);
    partidas = new PartidasPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  async function cadastrada(nome: string, criadaEm = AGORA): Promise<string> {
    const email = `${nome}-${randomUUID()}@exemplo.com`;
    const [{ id }] = await teste.banco
      .atual()
      .insert(pessoas)
      .values({ ...pessoaDeTeste({ email, nome }), criadaEm })
      .returning({ id: pessoas.id });
    return id;
  }

  async function usou(pessoaId: string, usadaEm: Date): Promise<void> {
    const expiraEm = new Date(usadaEm.getTime() + 90 * DIA);
    await teste.banco
      .atual()
      .insert(sessoes)
      .values({ pessoaId, hash: randomUUID(), usadaEm, expiraEm });
  }

  async function criou(organizadorId: string, criadaEm = AGORA, publica = true): Promise<string> {
    const partida = partidaDeTeste({
      id: segredos.novoId(),
      codigo: segredos.codigoDoLink(),
      organizadorId,
      confirmados: [],
      criadaEm,
      publica,
    });
    await partidas.criar(partida, segredos.novoId());
    return partida.id;
  }

  interface Lugar {
    situacao: SituacaoDaParticipacao;
    pedidoEm?: Date;
    respondidoEm?: Date;
  }

  async function lugar(partidaId: string, { situacao, pedidoEm, respondidoEm }: Lugar) {
    const pessoaId = await cadastrada('jogador');
    await teste.banco
      .atual()
      .insert(participacoes)
      .values({
        partidaId,
        pessoaId,
        situacao,
        posicoes: [],
        pedidoEm: pedidoEm ?? null,
        respondidoPor: respondidoEm ? pessoaId : null,
        respondidoEm: respondidoEm ?? null,
        desde: situacao === 'confirmado' ? (respondidoEm ?? AGORA) : null,
        convidadoEm: situacao === 'convidado' ? AGORA : null,
      });
  }

  it('cadastros: o total e as janelas, com as bordas de 7 e 14 dias e o relógio do banco adiantado (D-120)', async () => {
    await cadastrada('uma-hora', antes(HORA));
    await cadastrada('adiantada', new Date(AGORA.getTime() + MINUTO));
    await cadastrada('sete-dias', antes(7 * DIA));
    await cadastrada('dez-dias', antes(10 * DIA));
    await cadastrada('catorze-dias', antes(14 * DIA));

    expect(await medicoes.cadastros()).toBe(5);
    expect(await medicoes.cadastrosNa(SEMANA)).toBe(2);
    expect(await medicoes.cadastrosNa(ANTERIOR)).toBe(2);
  });

  it('ativos: cada pessoa conta uma vez, pela sessão usada depois do instante (D-120)', async () => {
    const ana = await cadastrada('ana');
    const bia = await cadastrada('bia');
    const caio = await cadastrada('caio');
    await usou(ana, antes(DIA));
    await usou(ana, antes(2 * DIA));
    await usou(bia, antes(8 * DIA));
    await usou(caio, antes(31 * DIA));

    expect(await medicoes.ativosDesde(antes(7 * DIA))).toBe(1);
    expect(await medicoes.ativosDesde(antes(30 * DIA))).toBe(2);
  });

  it('partidas criadas em cada janela, públicas e privadas (D-120)', async () => {
    const ana = await cadastrada('ana');
    await criou(ana, antes(DIA));
    await criou(ana, antes(2 * DIA), false);
    await criou(ana, antes(9 * DIA));

    expect(await medicoes.partidasCriadasNa(SEMANA)).toBe(2);
    expect(await medicoes.partidasCriadasNa(ANTERIOR)).toBe(1);
  });

  it('organizadores: o total e quem criou mais de uma (D-120)', async () => {
    expect(await medicoes.organizadores()).toEqual({ total: 0, recorrentes: 0 });

    const ana = await cadastrada('ana');
    const bia = await cadastrada('bia');
    await criou(ana);
    await criou(ana);
    await criou(bia);

    expect(await medicoes.organizadores()).toEqual({ total: 2, recorrentes: 1 });
  });

  it('pedidos feitos contam pela data do pedido, e convites não contam (D-120)', async () => {
    const partida = await criou(await cadastrada('ana'));
    await lugar(partida, { situacao: 'pendente', pedidoEm: antes(DIA) });
    await lugar(partida, { situacao: 'pendente', pedidoEm: antes(8 * DIA) });
    await lugar(partida, { situacao: 'convidado' });

    expect(await medicoes.pedidosFeitosNa(SEMANA)).toBe(1);
    expect(await medicoes.pedidosFeitosNa(ANTERIOR)).toBe(1);
  });

  it('aprovados: só quem foi aprovado, mesmo que tenha saído depois (D-120)', async () => {
    const partida = await criou(await cadastrada('ana'));
    const pedido = { pedidoEm: antes(10 * DIA) };
    await lugar(partida, { ...pedido, situacao: 'confirmado', respondidoEm: antes(DIA) });
    await lugar(partida, { ...pedido, situacao: 'espera', respondidoEm: antes(2 * DIA) });
    await lugar(partida, { ...pedido, situacao: 'cancelado', respondidoEm: antes(3 * DIA) });
    await lugar(partida, { ...pedido, situacao: 'desistiu', respondidoEm: antes(DIA) });
    await lugar(partida, { ...pedido, situacao: 'removido', respondidoEm: antes(DIA) });
    await lugar(partida, { ...pedido, situacao: 'convidado', respondidoEm: antes(DIA) });
    await lugar(partida, { ...pedido, situacao: 'recusado', respondidoEm: antes(DIA) });
    // Recusado, convidado como fixo e confirmado (RN-33): convidar apaga o pedido e a resposta,
    // como garante o convidar.spec.ts. É por isso que ele não conta como aprovado.
    await lugar(partida, { situacao: 'confirmado' });
    await lugar(partida, { ...pedido, situacao: 'cancelado' });
    await lugar(partida, { ...pedido, situacao: 'confirmado', respondidoEm: antes(8 * DIA) });

    expect(await medicoes.pedidosAprovadosNa(SEMANA)).toBe(6);
    expect(await medicoes.pedidosAprovadosNa(ANTERIOR)).toBe(1);
  });
});
