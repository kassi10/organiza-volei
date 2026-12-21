import { participacoes } from '../../src/adaptadores/saida/postgres/esquema/participacoes.js';
import { partidas as tabelaPartidas } from '../../src/adaptadores/saida/postgres/esquema/partidas.js';
import { PartidasPostgres } from '../../src/adaptadores/saida/postgres/partidas-postgres.js';
import { PessoasPostgres } from '../../src/adaptadores/saida/postgres/pessoas-postgres.js';
import { SegredosDoNode } from '../../src/adaptadores/saida/segredos/segredos-do-node.js';
import {
  apareceNaLista,
  type FiltroDeJogos,
  intervaloDo,
  SEM_FILTRO,
} from '../../src/dominio/partida/filtro-de-jogos.js';
import type { FaixaDeNivel } from '../../src/dominio/partida/opcoes.js';
import type { Partida } from '../../src/dominio/partida/partida.js';
import { partidaDeTeste } from '../fakes/partida-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from './banco-de-teste.js';

const CHAVE = '5d0f6c1e-7f0b-4a51-9a59-0c9a1b2c3d4e';
const OUTRA_CHAVE = '5d0f6c1e-7f0b-4a51-9a59-0c9a1b2c3d4f';
const DESDE = new Date('2026-12-19T12:00:00Z');

describe('Partidas com o Postgres', () => {
  const segredos = new SegredosDoNode('s'.repeat(32));
  let teste: BancoDeTeste;
  let partidas: PartidasPostgres;
  let pessoas: PessoasPostgres;
  let ana: string;
  let bia: string;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    partidas = new PartidasPostgres(teste.banco);
    pessoas = new PessoasPostgres(teste.banco);
  });

  afterAll(async () => {
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
    ana = (await pessoas.criar(pessoaDeTeste()))!.id;
    bia = (await pessoas.criar(pessoaDeTeste({ email: 'bia@exemplo.com', nome: 'Bia Lima' })))!.id;
  });

  const nova = (mudancas: Partial<Partida> = {}): Partida => {
    const organizadorId = mudancas.organizadorId ?? ana;
    return partidaDeTeste({
      id: segredos.novoId(),
      codigo: segredos.codigoDoLink(),
      organizadorId,
      confirmados: [{ pessoaId: organizadorId, posicoes: ['ponteiro', 'oposto'], desde: DESDE }],
      ...mudancas,
    });
  };

  it('a partida volta do banco igual, com tudo preenchido', async () => {
    const partida = nova({
      confirmados: [
        { pessoaId: bia, posicoes: ['qualquer'], desde: DESDE },
        { pessoaId: ana, posicoes: ['central'], desde: new Date('2026-12-19T12:05:00Z') },
      ],
    });

    await partidas.criar(partida, CHAVE);

    expect(await partidas.porCodigo(partida.codigo)).toEqual(partida);
    expect(await partidas.porChave(ana, CHAVE)).toEqual(partida);
  });

  it('a partida volta do banco igual, com os opcionais vazios', async () => {
    const partida = nova({
      modalidade: 'futevolei',
      formato: '2x2',
      nivel: null,
      jeitoDeJogar: null,
      bloqueioContaToque: null,
      usaLibero: null,
      outrasRegras: null,
      local: null,
      precoCentavos: null,
      orientacoes: null,
      publica: false,
      confirmados: [],
    });

    await partidas.criar(partida, CHAVE);

    expect(await partidas.porCodigo(partida.codigo)).toEqual(partida);
  });

  it('a partida que não existe devolve null', async () => {
    expect(await partidas.porCodigo('naoexiste2')).toBeNull();
    expect(await partidas.porChave(ana, CHAVE)).toBeNull();
  });

  it('a mesma chave duas vezes é recusada, sem deixar participação solta', async () => {
    await partidas.criar(nova(), CHAVE);

    await expect(partidas.criar(nova(), CHAVE)).rejects.toThrow('23505');
    expect(await teste.banco.atual().select().from(tabelaPartidas)).toHaveLength(1);
    expect(await teste.banco.atual().select().from(participacoes)).toHaveLength(1);
  });

  it('a chave de uma pessoa não atrapalha a de outra', async () => {
    await partidas.criar(nova(), CHAVE);
    await partidas.criar(nova({ organizadorId: bia }), CHAVE);
    await partidas.criar(nova(), OUTRA_CHAVE);

    expect(await teste.banco.atual().select().from(tabelaPartidas)).toHaveLength(3);
  });

  it('proximasDe e anterioresDe trazem as que a pessoa organiza e as que joga, sem repetir', async () => {
    const dia = (n: number) => new Date(`2026-12-${n}T23:00:00Z`);
    const agora = new Date('2026-12-24T01:00:00Z');
    const comAnaEBia: Partida['confirmados'] = [
      { pessoaId: bia, posicoes: ['central'], desde: DESDE },
      { pessoaId: ana, posicoes: ['libero'], desde: new Date('2026-12-19T13:00:00Z') },
    ];
    const organizaEJogou = nova({ inicio: dia(21) });
    const soJogou = nova({ organizadorId: bia, inicio: dia(22), confirmados: comAnaEBia });
    const acabouDeTerminar = nova({ inicio: dia(23), duracaoMin: 120 });
    const aindaEmJogo = nova({ inicio: dia(23), duracaoMin: 121 });
    const soOrganiza = nova({ inicio: dia(26), confirmados: [] });
    const vaiJogar = nova({ organizadorId: bia, inicio: dia(25), confirmados: comAnaEBia });
    const deOutraPessoa = nova({ organizadorId: bia, inicio: dia(24) });
    for (const partida of [
      organizaEJogou,
      soJogou,
      acabouDeTerminar,
      aindaEmJogo,
      soOrganiza,
      vaiJogar,
      deOutraPessoa,
    ]) {
      await partidas.criar(partida, segredos.novoId());
    }

    expect(await partidas.proximasDe(ana, agora, 50)).toEqual([aindaEmJogo, vaiJogar, soOrganiza]);
    expect(await partidas.proximasDe(ana, agora, 2)).toEqual([aindaEmJogo, vaiJogar]);
    expect(await partidas.anterioresDe(ana, agora, 50)).toEqual([
      acabouDeTerminar,
      soJogou,
      organizaEJogou,
    ]);
    expect(await partidas.anterioresDe(ana, agora, 1)).toEqual([acabouDeTerminar]);
    expect(await partidas.proximasDe(segredos.novoId(), agora, 50)).toEqual([]);
  });

  describe('jogos', () => {
    const AGORA = new Date('2026-12-19T15:30:00Z');
    const FAIXAS: FaixaDeNivel[] = [
      null,
      { de: 'iniciante', ate: 'iniciante' },
      { de: 'iniciante', ate: 'intermediario' },
      { de: 'iniciante', ate: 'avancado' },
      { de: 'intermediario', ate: 'avancado' },
      { de: 'avancado', ate: 'avancado' },
    ];
    // Em Chapecó: 12h30 (agora), 12h31, 18h, 23h59 de hoje, 0h e 11h59 de amanhã, e um dia longe.
    const INICIOS = [
      '2026-12-19T15:30:00Z',
      '2026-12-19T15:31:00Z',
      '2026-12-19T21:00:00Z',
      '2026-12-20T02:59:00Z',
      '2026-12-20T03:00:00Z',
      '2026-12-20T14:59:00Z',
      '2027-01-15T20:59:00Z',
    ];
    let todas: Partida[];

    beforeEach(async () => {
      todas = INICIOS.flatMap((inicio, i) =>
        FAIXAS.map((nivel, j) =>
          nova({
            inicio: new Date(inicio),
            nivel,
            modalidade: (['quadra', 'areia', 'futevolei'] as const)[(i + j) % 3],
            categoria: (['masculino', 'feminino', 'misto'] as const)[j % 3],
            publica: (i + j) % 4 !== 0,
          }),
        ),
      );
      for (const partida of todas) {
        await partidas.criar(partida, segredos.novoId());
      }
    });

    it.each<[string, Partial<FiltroDeJogos>]>([
      ['sem filtro', {}],
      ['quadra', { modalidade: 'quadra' }],
      ['feminino', { categoria: 'feminino' }],
      ['iniciante', { nivel: 'iniciante' }],
      ['intermediário', { nivel: 'intermediario' }],
      ['avançado', { nivel: 'avancado' }],
      ['hoje', { quando: intervaloDo('hoje', AGORA) }],
      ['amanhã', { quando: intervaloDo('amanha', AGORA) }],
      ['próximos 7 dias', { quando: intervaloDo('7dias', AGORA) }],
      ['manhã', { periodo: 'manha' }],
      ['tarde', { periodo: 'tarde' }],
      ['noite', { periodo: 'noite' }],
      ['tudo junto', { modalidade: 'areia', categoria: 'misto', nivel: 'iniciante' }],
      ['hoje à noite', { quando: intervaloDo('hoje', AGORA), periodo: 'noite' }],
    ])('%s: o banco devolve o mesmo que a regra', async (_nome, mudancas) => {
      const filtro = { ...SEM_FILTRO, ...mudancas };
      const esperadas = todas.filter((partida) => apareceNaLista(partida, filtro, AGORA));
      expect(esperadas.length).toBeGreaterThan(0);

      const jogos = await partidas.jogos(filtro, AGORA, 100);

      expect(codigos(jogos).toSorted()).toEqual(codigos(esperadas).toSorted());
      const inicios = jogos.map(({ inicio }) => inicio.getTime());
      expect(inicios).toEqual(inicios.toSorted((a, b) => a - b));
    });

    it('respeita o limite, com as mais próximas', async () => {
      const jogos = await partidas.jogos(SEM_FILTRO, AGORA, 3);

      expect(jogos).toHaveLength(3);
      expect(jogos[0].inicio).toEqual(new Date('2026-12-19T15:31:00Z'));
    });

    const codigos = (lista: Partida[]) => lista.map(({ codigo }) => codigo);
  });

  it('quantasCriou conta só as da pessoa, depois do instante', async () => {
    await partidas.criar(nova({ criadaEm: new Date('2026-12-18T12:00:00Z') }), segredos.novoId());
    await partidas.criar(nova({ criadaEm: new Date('2026-12-18T12:00:01Z') }), segredos.novoId());
    await partidas.criar(nova({ organizadorId: bia }), segredos.novoId());

    expect(await partidas.quantasCriou(ana, new Date('2026-12-18T12:00:00Z'))).toBe(1);
  });

  it('naoComecaram traz públicas e privadas que ainda não começaram, com os confirmados (D-120)', async () => {
    const dia = 24 * 60 * 60 * 1000;
    const publica = nova({ inicio: new Date(DESDE.getTime() + dia) });
    const privada = nova({
      publica: false,
      confirmados: [],
      inicio: new Date(DESDE.getTime() + 2 * dia),
    });
    const comecou = nova({ inicio: new Date(DESDE.getTime() - 60 * 60 * 1000) });
    for (const partida of [privada, comecou, publica]) {
      await partidas.criar(partida, segredos.novoId());
    }

    const lista = await partidas.naoComecaram(DESDE);

    expect(lista.map(({ codigo }) => codigo)).toEqual([publica.codigo, privada.codigo]);
    expect(lista[0].confirmados).toHaveLength(1);
  });

  it('o banco recusa um mínimo maior que as vagas', async () => {
    await expect(partidas.criar(nova({ vagas: 4, minimo: 5 }), CHAVE)).rejects.toThrow('23514');
  });

  it('nomesDe traz o nome de cada pessoa', async () => {
    expect(await pessoas.nomesDe([ana, bia])).toEqual(
      new Map([
        [ana, 'Ana Souza'],
        [bia, 'Bia Lima'],
      ]),
    );
    expect(await pessoas.nomesDe([])).toEqual(new Map());
  });

  it('travar a pessoa faz as ações dela esperarem a vez', async () => {
    const ordem: string[] = [];
    let travou = () => {};
    const primeiraTravou = new Promise<void>((resolver) => (travou = resolver));

    const primeira = teste.banco.emTransacao(async () => {
      await pessoas.travar([ana]);
      travou();
      await new Promise((seguir) => setTimeout(seguir, 100));
      ordem.push('primeira');
    });
    await primeiraTravou;
    const segunda = teste.banco.emTransacao(async () => {
      await pessoas.travar([ana]);
      ordem.push('segunda');
    });
    await Promise.all([primeira, segunda]);

    expect(ordem).toEqual(['primeira', 'segunda']);
  });
});
