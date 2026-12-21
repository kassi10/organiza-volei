import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { vagasRestantes } from '../partida/partida.js';
import {
  cancelarConvite,
  confirmarPresenca,
  convidar,
  limiteDoConvite,
  recusarConvite,
  vencerConvite,
} from './convidar.js';
import type { Participacao, SituacaoDaParticipacao } from './participacao.js';
import { mudarPosicao, pedir } from './pedir.js';

const AGORA = new Date('2026-12-19T15:00:00Z');
/** O prazo para fechar de partidaDeTeste(). */
const PRAZO = new Date('2026-12-23T23:00:00Z');
const INICIO = new Date('2026-12-24T23:00:00Z');
const ANA = 'pessoa-1';
const erro = (codigo: string) => expect.objectContaining({ codigo });

const com = (situacao: SituacaoDaParticipacao, mudancas: Partial<Participacao> = {}) =>
  participacaoDeTeste({ situacao, ...mudancas });
const convite = (mudancas: Partial<Participacao> = {}) =>
  com('convidado', {
    posicoes: [],
    pedidoEm: null,
    convidadoPor: ANA,
    convidadoEm: AGORA,
    ...mudancas,
  });
const ninguem = new Map<string, Participacao>();
const ja = (...atuais: Participacao[]) => new Map(atuais.map((uma) => [uma.pessoaId, uma]));

describe('convidar', () => {
  it('o convite reserva a vaga, sem posição e sem aprovação (RN-25 e RN-26)', () => {
    const partida = partidaDeTeste({ vagas: 2, minimo: 2 });
    expect(convidar(partida, ninguem, ['bia'], ANA, AGORA)).toEqual([
      {
        partidaId: 'partida-1',
        pessoaId: 'bia',
        situacao: 'convidado',
        posicoes: [],
        mensagem: null,
        pedidoEm: null,
        respondidoPor: null,
        respondidoEm: null,
        motivo: null,
        desde: null,
        convidadoPor: ANA,
        convidadoEm: AGORA,
        convites: 1,
      },
    ]);
    expect(vagasRestantes(partida)).toBe(1);
    const reservada = { ...partida, convidados: [{ pessoaId: 'bia', convidadoEm: AGORA }] };
    expect(vagasRestantes(reservada)).toBe(0);
  });

  it('se não há vaga para todas, não convida ninguém (RN-25)', () => {
    const partida = partidaDeTeste({ vagas: 3, minimo: 2 });
    expect(convidar(partida, ninguem, ['bia', 'caio', 'bia'], ANA, AGORA)).toHaveLength(2);
    expect(() => convidar(partida, ninguem, ['bia', 'caio', 'duda'], ANA, AGORA)).toThrow(
      erro('SEM_VAGA'),
    );
  });

  it.each<SituacaoDaParticipacao>([
    'recusado',
    'cancelado',
    'convite-recusado',
    'convite-expirado',
    'convite-cancelado',
  ])('quem está %s pode ser convidado, e começa do zero (RN-33)', (situacao) => {
    const atual = com(situacao, {
      pessoaId: 'bia',
      motivo: 'nivel',
      mensagem: 'Oi',
      respondidoPor: ANA,
      respondidoEm: AGORA,
    });
    // Sem a resposta antiga, quem foi recusado não conta como aprovado no painel (D-120).
    expect(convidar(partidaDeTeste(), ja(atual), ['bia'], ANA, AGORA)).toMatchObject([
      {
        situacao: 'convidado',
        motivo: null,
        mensagem: null,
        pedidoEm: null,
        respondidoPor: null,
        respondidoEm: null,
      },
    ]);
  });

  it.each<SituacaoDaParticipacao>(['pendente', 'espera', 'confirmado'])(
    'quem está %s não é convidado (D-108)',
    (situacao) => {
      const atual = com(situacao, { pessoaId: 'bia' });
      expect(() => convidar(partidaDeTeste(), ja(atual), ['bia'], ANA, AGORA)).toThrow(
        erro('JA_ESTA_NA_PARTIDA'),
      );
    },
  );

  it('quem já foi convidado continua com o primeiro convite, e não gasta outra vaga', () => {
    const partida = partidaDeTeste({
      vagas: 3,
      minimo: 2,
      convidados: [{ pessoaId: 'bia', convidadoEm: AGORA }],
    });
    const atual = convite({ pessoaId: 'bia' });
    const depois = new Date('2026-12-20T15:00:00Z');
    const novos = convidar(partida, ja(atual), ['bia', 'caio'], ANA, depois);
    expect(novos.map(({ pessoaId }) => pessoaId)).toEqual(['caio']);
  });

  it('o admin que não joga pode se convidar (D-110)', () => {
    const partida = partidaDeTeste({ confirmados: [] });
    expect(convidar(partida, ninguem, [ANA], ANA, AGORA)).toHaveLength(1);
  });

  it('só quem organiza, e só antes do jogo', () => {
    const partida = partidaDeTeste();
    expect(() => convidar(partida, ninguem, ['bia'], 'caio', AGORA)).toThrow(
      erro('SO_QUEM_ORGANIZA'),
    );
    expect(() => convidar(partida, ninguem, ['bia'], ANA, INICIO)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('limiteDoConvite (RN-27 e D-107)', () => {
  it.each([
    ['antes do prazo para fechar, vale até o prazo', '2026-12-23T22:59:00Z', PRAZO.toISOString()],
    ['no prazo, até 2 horas antes do jogo', PRAZO.toISOString(), '2026-12-24T21:00:00.000Z'],
    ['nas últimas 2 horas, até o jogo', '2026-12-24T21:00:00Z', INICIO.toISOString()],
  ])('feito %s', (_nome, feitoEm, limite) => {
    expect(limiteDoConvite(partidaDeTeste(), new Date(feitoEm)).toISOString()).toBe(limite);
  });
});

describe('responder o convite', () => {
  it('confirma com a posição, quando a partida pede (RN-109)', () => {
    const partida = partidaDeTeste();
    expect(confirmarPresenca(partida, convite(), ['central'], AGORA)).toEqual(
      convite({ situacao: 'confirmado', posicoes: ['central'], desde: AGORA }),
    );
    expect(() => confirmarPresenca(partida, convite(), [], AGORA)).toThrow(
      erro('POSICAO_INVALIDA'),
    );
    const rodizio = partidaDeTeste({ jeitoDeJogar: 'rodizio' });
    expect(confirmarPresenca(rodizio, convite(), [], AGORA).situacao).toBe('confirmado');
  });

  it('confirmar ou recusar duas vezes não muda nada', () => {
    const confirmado = com('confirmado', { desde: AGORA });
    expect(confirmarPresenca(partidaDeTeste(), confirmado, [], AGORA)).toBe(confirmado);
    const recusado = com('convite-recusado');
    expect(recusarConvite(partidaDeTeste(), recusado, AGORA)).toBe(recusado);
  });

  it('não vou libera a vaga, e a pessoa ainda pode pedir (RN-27 e RN-65)', () => {
    const recusado = recusarConvite(partidaDeTeste(), convite(), AGORA);
    expect(recusado.situacao).toBe('convite-recusado');
    const dados = { posicoes: ['central' as const], mensagem: '' };
    expect(pedir(partidaDeTeste(), recusado, 'pessoa-2', dados, AGORA).situacao).toBe('pendente');
  });

  it.each<SituacaoDaParticipacao>([
    'convite-cancelado',
    'convite-expirado',
    'recusado',
    'pendente',
  ])('quem está %s não confirma', (situacao) => {
    expect(() => confirmarPresenca(partidaDeTeste(), com(situacao), ['central'], AGORA)).toThrow(
      erro('CONVITE_NAO_VALE'),
    );
    expect(() => recusarConvite(partidaDeTeste(), com(situacao), AGORA)).toThrow(
      erro('CONVITE_NAO_VALE'),
    );
  });

  it('sem convite, ninguém confirma', () => {
    expect(() => confirmarPresenca(partidaDeTeste(), null, ['central'], AGORA)).toThrow(
      erro('CONVITE_NAO_VALE'),
    );
  });

  it('no prazo o convite não vale mais, mesmo antes de o relógio rodar', () => {
    expect(() => confirmarPresenca(partidaDeTeste(), convite(), ['central'], PRAZO)).toThrow(
      erro('CONVITE_NAO_VALE'),
    );
    const dados = { posicoes: ['central' as const], mensagem: '' };
    const pedido = pedir(partidaDeTeste(), convite(), 'pessoa-2', dados, PRAZO);
    expect(pedido).toMatchObject({ situacao: 'pendente', convidadoPor: null, convidadoEm: null });
  });

  it('com o convite valendo, pedir e mudar a posição não fazem nada por ele', () => {
    const dados = { posicoes: ['central' as const], mensagem: '' };
    const atual = convite();
    expect(pedir(partidaDeTeste(), atual, 'pessoa-2', dados, AGORA)).toBe(atual);
    expect(() => mudarPosicao(partidaDeTeste(), atual, ['central'], AGORA)).toThrow(
      erro('NAO_PARTICIPA'),
    );
  });

  it('depois que o jogo começou, ninguém responde', () => {
    const tarde = convite({ convidadoEm: new Date('2026-12-24T22:30:00Z') });
    expect(() => confirmarPresenca(partidaDeTeste(), tarde, ['central'], INICIO)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('cancelarConvite (RN-83)', () => {
  it('libera a vaga e deixa a pessoa pedir depois, até quem tinha sido recusado antes', () => {
    const cancelado = cancelarConvite(partidaDeTeste(), convite(), ANA, AGORA);
    expect(cancelado.situacao).toBe('convite-cancelado');
    const dados = { posicoes: ['central' as const], mensagem: '' };
    expect(pedir(partidaDeTeste(), cancelado, 'pessoa-2', dados, AGORA).situacao).toBe('pendente');
  });

  it.each<SituacaoDaParticipacao>(['convite-cancelado', 'convite-recusado', 'convite-expirado'])(
    'quem já está %s continua como está',
    (situacao) => {
      const atual = com(situacao);
      expect(cancelarConvite(partidaDeTeste(), atual, ANA, AGORA)).toBe(atual);
    },
  );

  it('quem acabou de confirmar não perde a vaga', () => {
    const confirmado = com('confirmado', { desde: AGORA });
    expect(() => cancelarConvite(partidaDeTeste(), confirmado, ANA, AGORA)).toThrow(
      erro('JA_CONFIRMOU'),
    );
  });

  it('só quem organiza, e só antes do jogo', () => {
    expect(() => cancelarConvite(partidaDeTeste(), convite(), 'caio', AGORA)).toThrow(
      erro('SO_QUEM_ORGANIZA'),
    );
    expect(() => cancelarConvite(partidaDeTeste(), convite(), ANA, INICIO)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('vencerConvite (RN-27)', () => {
  it('só no prazo, e só o convite que ninguém respondeu', () => {
    const atual = convite();
    const antes = new Date(PRAZO.getTime() - 1);
    expect(vencerConvite(partidaDeTeste(), atual, antes)).toBe(atual);
    expect(vencerConvite(partidaDeTeste(), atual, PRAZO).situacao).toBe('convite-expirado');

    const confirmado = com('confirmado', { desde: AGORA });
    expect(vencerConvite(partidaDeTeste(), confirmado, PRAZO)).toBe(confirmado);
  });
});
