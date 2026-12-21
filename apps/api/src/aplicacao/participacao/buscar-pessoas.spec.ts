import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { ParticipacoesEmMemoria } from '../../../test/fakes/participacoes-em-memoria.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { PartidasEmMemoria } from '../../../test/fakes/partidas-em-memoria.js';
import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { PessoasEmMemoria } from '../../../test/fakes/pessoas-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { LimiteDeBuscasEmMemoria } from '../../adaptadores/saida/memoria/limite-de-buscas-em-memoria.js';
import type { SituacaoDaParticipacao } from '../../dominio/participacao/participacao.js';
import { BuscarPessoas } from './buscar-pessoas.js';

const [ANA, BIA, CAIO, DUDA, EVA] = ['pessoa-1', 'pessoa-2', 'pessoa-3', 'pessoa-4', 'pessoa-5'];
const CODIGO = 'abcde23456';
const ANTIGO = new Date('2026-12-04T23:00:00Z');
const RECENTE = new Date('2026-12-11T23:00:00Z');
const erro = (codigo: string) => expect.objectContaining({ codigo });

describe('BuscarPessoas', () => {
  let relogio: RelogioFalso;
  let partidas: PartidasEmMemoria;
  let participacoes: ParticipacoesEmMemoria;
  let pessoas: PessoasEmMemoria;
  let buscar: BuscarPessoas;

  beforeEach(async () => {
    relogio = new RelogioFalso('2026-12-19T12:00:00Z');
    partidas = new PartidasEmMemoria();
    participacoes = new ParticipacoesEmMemoria(partidas);
    pessoas = new PessoasEmMemoria();
    const nomes = ['Ana Souza', 'Bia Lima', 'Cáio Reis', 'Duda Melo', 'Bia de Fora'];
    for (const [i, nome] of nomes.entries()) {
      await pessoas.criar(
        pessoaDeTeste({ nome, email: `p${i}@exemplo.com`, telefone: `+554998888000${i}` }),
      );
    }
    await partidas.criar(partidaDeTeste(), 'atual');
    await jogo('antigo2222', ANTIGO, [BIA, CAIO]);
    await jogo('recente222', RECENTE, [CAIO, DUDA]);
    await partidas.criar(
      partidaDeTeste({ id: 'alheio', codigo: 'alheio2222', organizadorId: EVA, confirmados: [] }),
      'alheio',
    );
    buscar = new BuscarPessoas({
      relogio,
      partidas,
      participacoes,
      pessoas,
      limite: new LimiteDeBuscasEmMemoria(),
    });
  });

  async function jogo(codigo: string, inicio: Date, quem: string[]): Promise<void> {
    await partidas.criar(partidaDeTeste({ id: codigo, codigo, inicio }), codigo);
    await estar(codigo, 'confirmado', ...quem);
  }
  const estar = (partidaId: string, situacao: SituacaoDaParticipacao, ...quem: string[]) =>
    participacoes.salvar(
      quem.map((pessoaId) =>
        participacaoDeTeste({
          partidaId,
          pessoaId,
          situacao,
          desde: ANTIGO,
          convidadoEm: relogio.agora(),
        }),
      ),
    );
  const nomesDe = async (busca: string) =>
    (await buscar.executar(ANA, CODIGO, busca)).map(({ nome }) => nome);

  it('sem texto, começa por quem jogou junto por último', async () => {
    expect(await buscar.executar(ANA, CODIGO, '  ')).toEqual([
      {
        pessoaId: CAIO,
        nome: 'Cáio Reis',
        ultimoJogo: RECENTE,
        lugar: null,
        admin: false,
        eu: false,
      },
      {
        pessoaId: DUDA,
        nome: 'Duda Melo',
        ultimoJogo: RECENTE,
        lugar: null,
        admin: false,
        eu: false,
      },
      { pessoaId: BIA, nome: 'Bia Lima', ultimoJogo: ANTIGO, lugar: null, admin: false, eu: false },
    ]);
  });

  it('pelo nome, só quem já esteve numa partida com o admin (D-105)', async () => {
    expect(await nomesDe('bia')).toEqual(['Bia Lima']);
    expect(await nomesDe('CAIO r')).toEqual(['Cáio Reis']);
    expect(await nomesDe('réis')).toEqual(['Cáio Reis']);
    expect(await nomesDe('de fora')).toEqual([]);
    expect(await nomesDe('ima')).toEqual([]);
    for (const coringa of ['%', '_', '.*', 'bia%']) {
      expect(await nomesDe(coringa)).toEqual([]);
    }
  });

  it('quem só pediu, recusou ou foi recusado não conta como quem jogou junto', async () => {
    for (const situacao of ['pendente', 'recusado', 'convite-recusado'] as const) {
      await estar('antigo2222', situacao, EVA);
      expect(await nomesDe('bia de')).toEqual([]);
    }
  });

  it.each<SituacaoDaParticipacao>([
    'pendente',
    'recusado',
    'cancelado',
    'convidado',
    'convite-recusado',
    'convite-cancelado',
    'convite-expirado',
  ])('quem pediu ou foi chamado nesta partida aparece pelo nome: %s', async (situacao) => {
    await estar('partida-1', situacao, EVA);
    expect(await nomesDe('bia de')).toEqual(['Bia de Fora']);
    expect(await nomesDe('')).toContain('Bia de Fora');
  });

  it('vale também a partida que o admin só jogou, e quem organizou', async () => {
    await estar('alheio', 'confirmado', ANA);
    const [eva] = await buscar.executar(ANA, CODIGO, 'bia de fora');
    expect(eva).toMatchObject({ pessoaId: EVA, ultimoJogo: null });
  });

  it.each(['(49) 98888-0004', '49988880004', '+55 49 98888-0004'])(
    'pelo telefone completo acha qualquer pessoa: %s',
    async (telefone) => {
      expect(await buscar.executar(ANA, CODIGO, telefone)).toEqual([
        {
          pessoaId: EVA,
          nome: 'Bia de Fora',
          ultimoJogo: null,
          lugar: null,
          admin: false,
          eu: false,
        },
      ]);
    },
  );

  it.each(['98888-0004', '8888', '(49) 98888-000', '(49) 98888-0009'])(
    'o telefone incompleto ou sem dono não acha ninguém: %s',
    async (telefone) => {
      expect(await buscar.executar(ANA, CODIGO, telefone)).toEqual([]);
    },
  );

  it('mostra o lugar de cada um nesta partida, e quem já organiza', async () => {
    await estar('partida-1', 'pendente', BIA);
    await estar('partida-1', 'convidado', CAIO);
    await estar('partida-1', 'cancelado', DUDA);
    await partidas.salvarCoOrganizadores('partida-1', [{ pessoaId: DUDA, desde: ANTIGO }]);
    const achadas = await buscar.executar(ANA, CODIGO, '');
    expect(achadas.map(({ nome, lugar, admin }) => [nome, lugar, admin])).toEqual([
      ['Cáio Reis', 'convidado', false],
      ['Duda Melo', null, true],
      ['Bia Lima', 'pendente', false],
    ]);
  });

  it('o admin que não joga aparece primeiro, para se adicionar (D-110)', async () => {
    await partidas.criar(
      partidaDeTeste({ id: 'sem-ana', codigo: 'semana2222', confirmados: [] }),
      'sem-ana',
    );
    const [primeira] = await buscar.executar(ANA, 'semana2222', '');
    expect(primeira).toMatchObject({ pessoaId: ANA, lugar: null, admin: true, eu: true });
    expect((await buscar.executar(ANA, 'semana2222', 'ana'))[0]).toMatchObject({ pessoaId: ANA });
  });

  it('só para quem organiza, e só antes do jogo', async () => {
    await expect(buscar.executar(BIA, CODIGO, '')).rejects.toEqual(erro('SO_QUEM_ORGANIZA'));
    relogio.definir('2026-12-24T23:00:00Z');
    await expect(buscar.executar(ANA, CODIGO, '')).rejects.toEqual(erro('PARTIDA_JA_COMECOU'));
  });

  it('são até 30 telefones por hora, e o nome não conta (D-106)', async () => {
    for (let i = 0; i < 30; i++) {
      await buscar.executar(ANA, CODIGO, '(49) 98888-0004');
    }
    await expect(buscar.executar(ANA, CODIGO, '(49) 98888-0004')).rejects.toEqual(
      erro('MUITAS_BUSCAS'),
    );
    expect(await nomesDe('bia')).toHaveLength(1);
    relogio.avancarMinutos(60);
    expect(await nomesDe('(49) 98888-0004')).toHaveLength(1);
  });

  it('devolve até 20 pessoas', async () => {
    await partidas.criar(partidaDeTeste({ id: 'cheia', codigo: 'cheia22222' }), 'cheia');
    const muitas = [];
    for (let i = 0; i < 25; i++) {
      const nova = await pessoas.criar(pessoaDeTeste({ nome: 'Gabi', email: `g${i}@exemplo.com` }));
      muitas.push(nova!.id);
    }
    await estar('cheia', 'confirmado', ...muitas);
    expect(await buscar.executar(ANA, CODIGO, '')).toHaveLength(20);
  });
});
