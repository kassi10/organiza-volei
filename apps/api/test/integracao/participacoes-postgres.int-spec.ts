import { sql } from 'drizzle-orm';
import { AgendaPostgres } from '../../src/adaptadores/saida/postgres/agenda-postgres.js';
import { EmailsDeAvisoPostgres } from '../../src/adaptadores/saida/postgres/emails-de-aviso-postgres.js';
import { SinoPostgres } from '../../src/adaptadores/saida/postgres/sino-postgres.js';
import { InscricoesPostgres } from '../../src/adaptadores/saida/postgres/inscricoes-postgres.js';
import { ParticipacoesPostgres } from '../../src/adaptadores/saida/postgres/participacoes-postgres.js';
import { PartidasPostgres } from '../../src/adaptadores/saida/postgres/partidas-postgres.js';
import { PessoasPostgres } from '../../src/adaptadores/saida/postgres/pessoas-postgres.js';
import { TransacaoPostgres } from '../../src/adaptadores/saida/postgres/transacao-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import { Avisos } from '../../src/aplicacao/avisos/avisos.js';
import { AvisosDosPedidos } from '../../src/aplicacao/avisos/avisos-dos-pedidos.js';
import { ConvitesDaPartida } from '../../src/aplicacao/participacao/convites-da-partida.js';
import { MinhaParticipacao } from '../../src/aplicacao/participacao/minha-participacao.js';
import { PedidosDaPartida } from '../../src/aplicacao/participacao/pedidos-da-partida.js';
import { VencerConvite } from '../../src/aplicacao/participacao/vencer-convite.js';
import { ErroDeRegra } from '../../src/dominio/comum/erro-de-regra.js';
import type { LugarEmPartida } from '../../src/dominio/participacao/outras.js';
import type { Participacao } from '../../src/dominio/participacao/participacao.js';
import { type Partida, vagasRestantes } from '../../src/dominio/partida/partida.js';
import { participacaoDeTeste } from '../fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../fakes/participacoes-em-memoria.js';
import { partidaDeTeste } from '../fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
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
    for (const situacao of [
      'pendente',
      'espera',
      'confirmado',
      'recusado',
      'cancelado',
      'convidado',
      'convite-recusado',
      'convite-expirado',
      'convite-cancelado',
    ] as const) {
      const partida = await nova();
      porSituacao.set(partida.id, partida);
      await participacoes.salvar([
        pedido(partida, bia, { situacao, desde: AGORA, convidadoEm: AGORA }),
      ]);
    }
    const situacoesDe = async (achadas: Partida[]) => {
      const ids = achadas.map(({ id }) => id);
      const minhas = await participacoes.daPessoa(bia, ids);
      return ids.map((id) => String(minhas.get(id)?.situacao)).toSorted();
    };
    const { inicio } = [...porSituacao.values()][0];
    const depois = (minutos: number) => new Date(inicio.getTime() + minutos * 60_000);

    const antes = await partidas.proximasDe(bia, AGORA, 50);
    expect(await situacoesDe(antes)).toEqual(['confirmado', 'convidado', 'espera', 'pendente']);
    expect(await situacoesDe(await partidas.proximasDe(bia, inicio, 50))).toEqual(['confirmado']);
    expect(await situacoesDe(await partidas.anterioresDe(bia, depois(121), 50))).toEqual([
      'confirmado',
    ]);
  });

  it('guarda o convite, e ele ocupa a vaga', async () => {
    const partida = await nova({ vagas: 3, minimo: 2 });
    const convite = pedido(partida, bia, {
      situacao: 'convidado',
      pedidoEm: null,
      convidadoPor: ana,
      convidadoEm: AGORA,
      convites: 2,
    });
    await participacoes.salvar([
      convite,
      pedido(partida, caio, { situacao: 'confirmado', desde: AGORA }),
    ]);

    expect(await participacoes.da(partida.id, bia)).toEqual(convite);
    const lida = (await partidas.porCodigo(partida.codigo))!;
    expect(lida.convidados).toEqual([{ pessoaId: bia, convidadoEm: AGORA }]);
    expect(lida.confirmados.map(({ pessoaId }) => pessoaId)).toEqual([caio]);
    expect(vagasRestantes(lida)).toBe(1);
  });

  it('co-organizadores: entram, saem e enxergam a partida em Minhas partidas', async () => {
    const partida = await nova();
    const daBia = { pessoaId: bia, desde: AGORA };
    const doCaioTambem = { pessoaId: caio, desde: DEPOIS };
    await partidas.salvarCoOrganizadores(partida.id, [daBia, doCaioTambem]);
    expect((await partidas.porCodigo(partida.codigo))!.coOrganizadores).toEqual([
      daBia,
      doCaioTambem,
    ]);
    const fim = new Date(partida.inicio.getTime() + partida.duracaoMin * 60_000);
    expect(await partidas.proximasDe(bia, AGORA, 50)).toHaveLength(1);
    expect(await partidas.anterioresDe(bia, fim, 50)).toHaveLength(1);

    await partidas.salvarCoOrganizadores(partida.id, [doCaioTambem]);
    expect((await partidas.porCodigo(partida.codigo))!.coOrganizadores).toEqual([doCaioTambem]);
    expect(await partidas.proximasDe(bia, AGORA, 50)).toEqual([]);
    await partidas.salvarCoOrganizadores(partida.id, []);
    expect((await partidas.porCodigo(partida.codigo))!.coOrganizadores).toEqual([]);
  });

  const montar = () => {
    const agenda = new AgendaPostgres(teste.banco);
    const relogio = new RelogioFalso(AGORA.toISOString());
    const avisos = new Avisos({
      agenda,
      inscricoes: new InscricoesPostgres(teste.banco),
      sino: new SinoPostgres(teste.banco),
      comNotificacao: false,
    });
    const deps = { agenda, relogio, partidas, participacoes, pessoas, avisos };
    const comTransacao = { ...deps, transacao: new TransacaoPostgres(teste.banco) };
    return {
      relogio,
      convites: new ConvitesDaPartida(comTransacao),
      pedidos: new PedidosDaPartida(comTransacao),
      minha: new MinhaParticipacao({
        ...comTransacao,
        avisosDosPedidos: new AvisosDosPedidos(deps),
      }),
      vencer: (codigo: string, pessoaId: string, quando: Date) =>
        teste.banco.emTransacao(() =>
          new VencerConvite(deps).executar({ codigo, pessoaId }, quando),
        ),
    };
  };

  describe('duas ações ao mesmo tempo', () => {
    const comUmaVaga = () =>
      nova({ vagas: 2, minimo: 2, confirmados: [{ pessoaId: ana, posicoes: [], desde: AGORA }] });
    const ocupadas = async ({ codigo }: Partida) => {
      const { confirmados, convidados } = (await partidas.porCodigo(codigo))!;
      return confirmados.length + convidados.length;
    };

    it('dois convites para a última vaga: só um ocupa', async () => {
      const { convites } = montar();
      for (let i = 0; i < 5; i++) {
        const partida = await comUmaVaga();
        const desfechos = await Promise.allSettled([
          convites.convidar(ana, partida.codigo, [bia]),
          convites.convidar(ana, partida.codigo, [caio]),
        ]);
        expect(desfechos.map(({ status }) => status).toSorted()).toEqual(['fulfilled', 'rejected']);
        expect(await ocupadas(partida)).toBe(2);
      }
    });

    it('um convite e uma aprovação para a última vaga: só um ocupa', async () => {
      const { convites, pedidos } = montar();
      for (let i = 0; i < 5; i++) {
        const partida = await comUmaVaga();
        await participacoes.salvar([pedido(partida, caio)]);
        await Promise.allSettled([
          convites.convidar(ana, partida.codigo, [bia]),
          pedidos.aprovar(ana, partida.codigo, [caio]),
        ]);
        expect(await ocupadas(partida)).toBe(2);
      }
    });

    it('cancelar e confirmar o mesmo convite: vale o primeiro', async () => {
      const { convites, minha } = montar();
      for (let i = 0; i < 5; i++) {
        const partida = await nova({ jeitoDeJogar: 'rodizio' });
        await convites.convidar(ana, partida.codigo, [bia]);
        const desfechos = await Promise.allSettled([
          minha.confirmar(bia, partida.codigo, []),
          convites.cancelar(ana, partida.codigo, bia),
        ]);
        expect(desfechos.map(({ status }) => status).toSorted()).toEqual(['fulfilled', 'rejected']);
      }
    });

    it('confirmar e vencer ao mesmo tempo: no prazo, o convite não vale mais', async () => {
      const { convites, minha, relogio, vencer } = montar();
      const partida = await nova({ jeitoDeJogar: 'rodizio' });
      await convites.convidar(ana, partida.codigo, [bia]);
      relogio.definir(partida.prazoParaFechar.toISOString());
      const [confirmou] = await Promise.allSettled([
        minha.confirmar(bia, partida.codigo, []),
        vencer(partida.codigo, bia, partida.prazoParaFechar),
      ]);
      expect(confirmou.status).toBe('rejected');
      expect((await participacoes.da(partida.id, bia))?.situacao).toBe('convite-expirado');
    });
  });

  it('os jogos em aberto de cada pessoa, do mais perto ao mais longe', async () => {
    const inicio = new Date('2026-12-19T13:00:00Z'); // Termina às 15h, que é agora.
    const terminada = await nova({ inicio });
    const andando = await nova({ inicio, duracaoMin: 121 });
    const longe = await nova({ modalidade: 'areia', formato: '2x2' });
    const recusada = await nova();
    const confirmado = { situacao: 'confirmado', desde: AGORA } as const;
    await participacoes.salvar([
      pedido(terminada, bia, confirmado),
      pedido(andando, bia, confirmado),
      pedido(longe, bia, { situacao: 'espera' }),
      pedido(longe, caio, { situacao: 'convidado', convidadoEm: AGORA }),
      pedido(recusada, bia, { situacao: 'recusado' }),
    ]);

    const doBanco = await participacoes.emAberto([bia, caio], AGORA);
    expect(doBanco.map(({ partida, minha }) => [partida.id, minha.pessoaId])).toEqual([
      [andando.id, bia],
      ...[
        [longe.id, bia],
        [longe.id, caio],
      ].toSorted(([, a], [, b]) => (a < b ? -1 : 1)),
    ]);
    const daBia = doBanco.filter(({ minha }) => minha.pessoaId === bia);
    expect(daBia[1].minha).toEqual(await participacoes.da(longe.id, bia));
    const { id, codigo, modalidade, formato, duracaoMin, prazoParaFechar } = longe;
    const dados = { id, codigo, modalidade, formato, duracaoMin, prazoParaFechar };
    expect(daBia[1].partida).toEqual({ ...dados, inicio: longe.inicio });
    expect(await participacoes.emAberto([], AGORA)).toEqual([]);

    // O repositório dos testes de caso de uso responde o mesmo.
    const emMemoria = new PartidasEmMemoria();
    for (const { codigo: qual } of [longe, recusada, andando, terminada]) {
      const partida = (await partidas.porCodigo(qual))!;
      await emMemoria.criar({ ...partida, confirmados: [], convidados: [] }, qual);
    }
    const outro = new ParticipacoesEmMemoria(emMemoria);
    for (const partida of [longe, recusada, andando, terminada]) {
      const todas = await Promise.all([caio, bia].map((id) => participacoes.da(partida.id, id)));
      await outro.salvar(todas.filter((uma) => uma !== null));
    }
    const resumo = (lugares: LugarEmPartida[]) =>
      lugares.map(({ partida, minha }) => [partida.id, minha]);
    expect(resumo(await outro.emAberto([bia, caio], AGORA))).toEqual(resumo(doBanco));
  });

  describe('duas ações da mesma pessoa no mesmo horário (RN-35 a RN-37)', () => {
    const RODADAS = 10;
    /** O código de cada ação recusada. Um erro do banco, como um deadlock, fica sem código. */
    const recusas = (resultados: PromiseSettledResult<unknown>[]) =>
      resultados
        .filter((resultado) => resultado.status === 'rejected')
        .map(({ reason }) => (reason instanceof ErroDeRegra ? reason.codigo : undefined));
    const situacoes = async (pessoaId: string, ...quais: Partida[]) => {
      const dela = await participacoes.daPessoa(
        pessoaId,
        quais.map(({ id }) => id),
      );
      return quais.map(({ id }) => dela.get(id)?.situacao);
    };

    it('dois organizadores aprovam a pessoa: só uma partida fica com ela', async () => {
      const { pedidos } = montar();
      for (let i = 0; i < RODADAS; i++) {
        const daAna = await nova({ confirmados: [] });
        const doCaio = await nova({ confirmados: [], organizadorId: caio });
        await participacoes.salvar([pedido(daAna, bia), pedido(doCaio, bia)]);
        await Promise.all([
          pedidos.aprovar(ana, daAna.codigo, [bia]),
          pedidos.aprovar(caio, doCaio.codigo, [bia]),
        ]);
        const onde = await situacoes(bia, daAna, doCaio);
        expect(new Set(onde)).toEqual(new Set(['cancelado', 'confirmado']));
        await participacoes.salvar([
          pedido(daAna, bia, { situacao: 'cancelado' }),
          pedido(doCaio, bia, { situacao: 'cancelado' }),
        ]);
      }
    });

    it('aprovar várias, e elas confirmarem em outra, não trava para sempre', async () => {
      const { pedidos, minha, convites } = montar();
      for (let i = 0; i < RODADAS; i++) {
        const daAna = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        const outra = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        await participacoes.salvar([pedido(daAna, bia), pedido(daAna, caio)]);
        await convites.convidar(ana, outra.codigo, [caio, bia]);
        const resultados = await Promise.allSettled([
          pedidos.aprovar(ana, daAna.codigo, [caio, bia]),
          minha.confirmar(caio, outra.codigo, []),
          minha.confirmar(bia, outra.codigo, []),
        ]);
        // Quem a aprovação confirmou antes perde o convite da outra (RN-37), e confirmar é recusado.
        expect(recusas(resultados)).not.toContain(undefined);
        for (const quem of [bia, caio]) {
          const onde = await situacoes(quem, daAna, outra);
          expect(onde.filter((situacao) => situacao === 'confirmado')).toHaveLength(1);
        }
        for (const quem of [bia, caio]) {
          await participacoes.salvar([
            pedido(daAna, quem, { situacao: 'cancelado' }),
            pedido(outra, quem, { situacao: 'cancelado' }),
          ]);
        }
      }
    });

    it('aprovar as mesmas pessoas em ordens diferentes, em duas partidas, não trava (documento 14, 5.8)', async () => {
      const { pedidos } = montar();
      for (let i = 0; i < RODADAS; i++) {
        const uma = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        const outra = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        await participacoes.salvar([
          pedido(uma, bia),
          pedido(uma, caio),
          pedido(outra, bia),
          pedido(outra, caio),
        ]);
        const resultados = await Promise.allSettled([
          pedidos.aprovar(ana, uma.codigo, [bia, caio]),
          pedidos.aprovar(ana, outra.codigo, [caio, bia]),
        ]);
        expect(recusas(resultados)).toEqual([]);
        for (const quem of [bia, caio]) {
          const onde = await situacoes(quem, uma, outra);
          expect(new Set(onde)).toEqual(new Set(['cancelado', 'confirmado']));
          await participacoes.salvar([
            pedido(uma, quem, { situacao: 'cancelado' }),
            pedido(outra, quem, { situacao: 'cancelado' }),
          ]);
        }
      }
    });

    it('aprovar enquanto a própria pessoa cancela o pedido não trava (documento 14, 5.8)', async () => {
      const { pedidos, minha } = montar();
      for (let i = 0; i < RODADAS; i++) {
        const partida = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        await participacoes.salvar([pedido(partida, bia), pedido(partida, caio)]);
        const resultados = await Promise.allSettled([
          pedidos.aprovar(ana, partida.codigo, [caio, bia]),
          minha.sair(bia, partida.codigo),
          minha.sair(caio, partida.codigo),
        ]);
        // Quem chega depois da aprovação encontra a pessoa confirmada, e sair dela é a funcionalidade 9.
        expect(recusas(resultados)).not.toContain(undefined);
      }
    });

    it('a recusa não vira cancelamento quando a pessoa é confirmada em outra (RN-33)', async () => {
      const { pedidos, minha, convites } = montar();
      for (let i = 0; i < RODADAS; i++) {
        const recusa = await nova({ confirmados: [] });
        const outra = await nova({ confirmados: [], jeitoDeJogar: 'rodizio' });
        await participacoes.salvar([pedido(recusa, bia)]);
        await convites.convidar(ana, outra.codigo, [bia]);
        const [{ respostas }] = await Promise.all([
          pedidos.recusar(ana, recusa.codigo, bia, null),
          minha.confirmar(bia, outra.codigo, []),
        ]);
        // O organizador vê o mesmo que ficou guardado.
        expect(await situacoes(bia, recusa, outra)).toEqual([respostas[0].situacao, 'confirmado']);
        await participacoes.salvar([pedido(outra, bia, { situacao: 'cancelado' })]);
      }
    });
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
      await pessoas.travar([ana]);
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

  it('quem já jogou junto, e quando foi a última vez (D-105)', async () => {
    const eva = (await pessoas.criar(pessoaDeTeste({ nome: 'eva', email: 'eva@exemplo.com' })))!.id;
    const jogo = async (inicio: string, organizadorId: string, ...confirmados: string[]) => {
      const partida = await nova({ inicio: new Date(inicio), organizadorId });
      await participacoes.salvar(
        confirmados.map((quem) => pedido(partida, quem, { situacao: 'confirmado', desde: AGORA })),
      );
      return partida;
    };
    const antigo = await jogo('2026-12-04T23:00:00Z', ana, bia, caio);
    await jogo('2026-12-11T23:00:00Z', caio, bia);
    await jogo('2026-12-24T23:00:00Z', ana, bia);
    const futuro = await jogo('2026-12-25T23:00:00Z', bia);
    await participacoes.salvar([pedido(antigo, eva, { situacao: 'recusado' })]);
    await partidas.salvarCoOrganizadores(futuro.id, [{ pessoaId: eva, desde: AGORA }]);

    expect(await participacoes.companheirosDe(ana, AGORA)).toEqual(
      new Map([
        [bia, new Date('2026-12-04T23:00:00Z')],
        [caio, new Date('2026-12-04T23:00:00Z')],
      ]),
    );
    expect(await participacoes.companheirosDe(bia, AGORA)).toEqual(
      new Map<string, Date | null>([
        [ana, new Date('2026-12-04T23:00:00Z')],
        [caio, new Date('2026-12-11T23:00:00Z')],
        [eva, null],
      ]),
    );
  });

  it('acha pelo telefone todas as pessoas que têm aquele número', async () => {
    const telefone = '+5549988887777';
    const ids = [];
    for (const nome of ['gabi', 'hugo']) {
      const email = `${nome}@exemplo.com`;
      ids.push((await pessoas.criar(pessoaDeTeste({ nome, email, telefone })))!.id);
    }
    const achadas = await pessoas.porTelefone(telefone);
    expect([...achadas.keys()].toSorted()).toEqual(ids.toSorted());
    expect(await pessoas.porTelefone('+5549988887770')).toEqual(new Map());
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
