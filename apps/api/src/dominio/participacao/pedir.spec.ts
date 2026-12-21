import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import type { SituacaoDaParticipacao } from './participacao.js';
import { mudarPosicao, pedir, sair } from './pedir.js';

const AGORA = new Date('2026-12-19T15:00:00Z');
const BIA = 'pessoa-2';
const erro = (codigo: string) => expect.objectContaining({ codigo });
const com = (situacao: SituacaoDaParticipacao) =>
  participacaoDeTeste({
    situacao,
    respondidoPor: 'pessoa-1',
    respondidoEm: new Date('2026-12-19T14:00:00Z'),
  });

describe('pedir', () => {
  const partida = partidaDeTeste();
  const dados = { posicoes: ['central' as const], mensagem: '  Sou amiga do Bruno ' };

  it('quem não participa fica com o pedido pendente (RN-28 e RN-66)', () => {
    expect(pedir(partida, null, BIA, dados, AGORA)).toEqual({
      partidaId: 'partida-1',
      pessoaId: BIA,
      situacao: 'pendente',
      posicoes: ['central'],
      mensagem: 'Sou amiga do Bruno',
      pedidoEm: AGORA,
      respondidoPor: null,
      respondidoEm: null,
      motivo: null,
      desde: null,
      convidadoPor: null,
      convidadoEm: null,
      convites: 0,
    });
  });

  it('a mensagem é opcional e tem até 200 letras (RN-66 e RN-122)', () => {
    const com200 = 'á'.repeat(200);
    expect(pedir(partida, null, BIA, { ...dados, mensagem: '  ' }, AGORA).mensagem).toBeNull();
    expect(pedir(partida, null, BIA, { ...dados, mensagem: com200 }, AGORA).mensagem).toBe(com200);
    expect(() => pedir(partida, null, BIA, { ...dados, mensagem: `${com200}a` }, AGORA)).toThrow(
      erro('TEXTO_LONGO'),
    );
  });

  it('pede a posição só quando a partida pede (RN-108 e RN-109)', () => {
    expect(() => pedir(partida, null, BIA, { ...dados, posicoes: [] }, AGORA)).toThrow(
      erro('POSICAO_INVALIDA'),
    );
    const rodizio = partidaDeTeste({ jeitoDeJogar: 'rodizio' });
    expect(pedir(rodizio, null, BIA, dados, AGORA).posicoes).toEqual([]);
  });

  it('quem foi recusado não pede de novo (RN-33)', () => {
    expect(() => pedir(partida, com('recusado'), BIA, dados, AGORA)).toThrow(
      erro('NAO_PODE_PEDIR_DE_NOVO'),
    );
  });

  it('quem cancelou pede de novo, e vai para o fim da ordem (RN-32)', () => {
    expect(pedir(partida, com('cancelado'), BIA, dados, AGORA)).toEqual(
      pedir(partida, null, BIA, dados, AGORA),
    );
  });

  it.each<SituacaoDaParticipacao>(['pendente', 'confirmado', 'espera'])(
    'quem já está como %s continua igual: tocou duas vezes, ou a resposta se perdeu',
    (situacao) => {
      const atual = com(situacao);
      expect(pedir(partida, atual, BIA, dados, AGORA)).toBe(atual);
    },
  );

  it('quem organiza não pede na própria partida (D-103)', () => {
    expect(() => pedir(partida, null, 'pessoa-1', dados, AGORA)).toThrow(erro('VOCE_ORGANIZA'));
  });

  it('ninguém pede depois que o jogo começa (RN-31)', () => {
    const umPoucoAntes = new Date(partida.inicio.getTime() - 1);
    expect(pedir(partida, null, BIA, dados, umPoucoAntes).situacao).toBe('pendente');
    expect(() => pedir(partida, null, BIA, dados, partida.inicio)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('sair', () => {
  const partida = partidaDeTeste();

  it.each<SituacaoDaParticipacao>(['pendente', 'espera'])(
    'de %s, a pessoa sai sem aprovação (RN-32 e RN-73)',
    (situacao) => {
      expect(sair(partida, com(situacao), AGORA)).toEqual({
        ...com(situacao),
        situacao: 'cancelado',
      });
    },
  );

  it('repetir a saída não muda nada', () => {
    const atual = com('cancelado');
    expect(sair(partida, atual, AGORA)).toBe(atual);
  });

  it.each<SituacaoDaParticipacao>(['confirmado', 'recusado'])(
    'de %s não dá: o pedido já foi respondido (RN-32)',
    (situacao) => {
      expect(() => sair(partida, com(situacao), AGORA)).toThrow(erro('PEDIDO_JA_RESPONDIDO'));
    },
  );

  it('sem participar, ou com o jogo começado, não há de onde sair', () => {
    expect(() => sair(partida, null, AGORA)).toThrow(erro('NAO_PARTICIPA'));
    expect(() => sair(partida, com('pendente'), partida.inicio)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});

describe('mudarPosicao', () => {
  const partida = partidaDeTeste();

  it.each<SituacaoDaParticipacao>(['pendente', 'confirmado', 'espera'])(
    'quem está como %s muda sem nova aprovação (RN-110)',
    (situacao) => {
      expect(mudarPosicao(partida, com(situacao), ['levantador', 'oposto'], AGORA)).toEqual({
        ...com(situacao),
        posicoes: ['levantador', 'oposto'],
      });
    },
  );

  it.each([null, com('recusado'), com('cancelado')])('quem está fora não muda: %#', (atual) => {
    expect(() => mudarPosicao(partida, atual, ['levantador'], AGORA)).toThrow(
      erro('NAO_PARTICIPA'),
    );
  });

  it('segue as opções da partida e só vale antes do jogo (RN-108)', () => {
    expect(() => mudarPosicao(partida, com('confirmado'), ['libero'], AGORA)).toThrow(
      erro('POSICAO_INVALIDA'),
    );
    expect(() => mudarPosicao(partida, com('confirmado'), ['central'], partida.inicio)).toThrow(
      erro('PARTIDA_JA_COMECOU'),
    );
  });
});
