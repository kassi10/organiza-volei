import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import type { SituacaoDaParticipacao } from './participacao.js';
import { aprovar, esperaResposta, recusar } from './responder.js';

const AGORA = new Date('2026-12-19T15:00:00Z');
const ANA = 'pessoa-1';
const erro = (codigo: string) => expect.objectContaining({ codigo });
const pedidoDe = (pessoaId: string, hora: string, situacao: SituacaoDaParticipacao = 'pendente') =>
  participacaoDeTeste({ pessoaId, situacao, pedidoEm: new Date(`2026-12-19T${hora}:00Z`) });

describe('aprovar', () => {
  /** A Ana organiza e joga: sobram duas vagas. */
  const partida = partidaDeTeste({ vagas: 3, minimo: 2 });

  it('confirma na ordem dos pedidos, e o resto vai para a lista de espera (RN-30 e RN-62)', () => {
    const [bia, caio, duda] = [
      pedidoDe('bia', '13:00'),
      pedidoDe('caio', '13:05'),
      pedidoDe('duda', '13:10'),
    ];

    const resposta = { respondidoPor: ANA, respondidoEm: AGORA };
    expect(aprovar(partida, [duda, bia, caio], ANA, AGORA)).toEqual([
      { ...bia, ...resposta, situacao: 'confirmado', desde: AGORA },
      { ...caio, ...resposta, situacao: 'confirmado', desde: AGORA },
      { ...duda, ...resposta, situacao: 'espera' },
    ]);
  });

  it('pedidos na mesma hora sempre saem na mesma ordem', () => {
    const iguais = ['caio', 'ana', 'bia'].map((id) => pedidoDe(id, '13:00'));
    const ordem = aprovar(partida, iguais, ANA, AGORA).map(({ pessoaId }) => pessoaId);
    expect(ordem).toEqual(['ana', 'bia', 'caio']);
  });

  it('quem não está mais pendente fica de fora e não gasta vaga (RN-32 e RN-71)', () => {
    const aprovados = aprovar(
      partida,
      [
        pedidoDe('cancelou', '12:00', 'cancelado'),
        pedidoDe('recusado', '12:01', 'recusado'),
        pedidoDe('na-espera', '12:02', 'espera'),
        pedidoDe('bia', '13:00'),
        pedidoDe('caio', '13:05'),
      ],
      ANA,
      AGORA,
    );
    expect(aprovados.map(({ pessoaId, situacao }) => [pessoaId, situacao])).toEqual([
      ['bia', 'confirmado'],
      ['caio', 'confirmado'],
    ]);
  });

  it('com a partida lotada, todos vão para a lista de espera (RN-30)', () => {
    const lotada = partidaDeTeste({ vagas: 1 });
    expect(aprovar(lotada, [pedidoDe('bia', '13:00')], ANA, AGORA)).toMatchObject([
      { situacao: 'espera', desde: null },
    ]);
  });

  it('só quem organiza, e só antes do jogo (RN-28 e RN-31)', () => {
    expect(() => aprovar(partida, [], 'pessoa-2', AGORA)).toThrow(erro('SO_QUEM_ORGANIZA'));
    expect(() => aprovar(partida, [], ANA, partida.inicio)).toThrow(erro('PARTIDA_JA_COMECOU'));
  });
});

describe('recusar', () => {
  const partida = partidaDeTeste();

  it.each(['nivel', null] as const)(
    'guarda quem recusou, quando e o motivo: %s (RN-69)',
    (motivo) => {
      const pedido = pedidoDe('bia', '13:00');
      expect(recusar(partida, pedido, motivo, ANA, AGORA)).toEqual({
        ...pedido,
        situacao: 'recusado',
        motivo,
        respondidoPor: ANA,
        respondidoEm: AGORA,
      });
    },
  );

  it.each<SituacaoDaParticipacao>(['confirmado', 'espera', 'recusado', 'cancelado'])(
    'vale a primeira resposta: quem está como %s não muda (RN-71)',
    (situacao) => {
      const respondido = pedidoDe('bia', '13:00', situacao);
      expect(recusar(partida, respondido, 'nivel', ANA, AGORA)).toBe(respondido);
    },
  );

  it('só quem organiza, e só antes do jogo', () => {
    const pedido = pedidoDe('bia', '13:00');
    expect(() => recusar(partida, pedido, null, 'bia', AGORA)).toThrow(erro('SO_QUEM_ORGANIZA'));
    expect(() => recusar(partida, pedido, null, ANA, partida.inicio)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('esperaResposta', () => {
  const partida = partidaDeTeste();

  it('o pedido sem resposta deixa de valer quando o jogo começa (RN-31)', () => {
    const umPoucoAntes = new Date(partida.inicio.getTime() - 1);
    expect(esperaResposta(participacaoDeTeste(), partida, umPoucoAntes)).toBe(true);
    expect(esperaResposta(participacaoDeTeste(), partida, partida.inicio)).toBe(false);
    expect(esperaResposta(participacaoDeTeste({ situacao: 'espera' }), partida, AGORA)).toBe(false);
  });
});
