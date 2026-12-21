import { participacaoDeTeste } from '../../../test/fakes/participacao-de-teste.js';
import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import { type LugarEmPartida, noHorario, sairPorOutra } from './outras.js';
import type { SituacaoDaParticipacao } from './participacao.js';

const AGORA = new Date('2026-12-19T12:00:00Z');
const ESTA = partidaDeTeste();
const CEDO = new Date('2026-12-24T22:00:00Z');

/** O lugar da pessoa numa partida, uma hora antes desta, e com uma hora em comum. */
function lugar(situacao: SituacaoDaParticipacao, mudancas = {}): LugarEmPartida {
  return {
    partida: partidaDeTeste({ id: `outra-${situacao}`, inicio: CEDO, ...mudancas }),
    minha: participacaoDeTeste({ situacao, convidadoEm: AGORA, desde: AGORA }),
  };
}

describe('noHorario', () => {
  it('diz onde a pessoa joga (RN-35), e de onde sai se for confirmada (RN-37)', () => {
    const [joga, pediu, espera, convidada] = [
      lugar('confirmado'),
      lugar('pendente'),
      lugar('espera'),
      lugar('convidado'),
    ];
    expect(noHorario(ESTA, [pediu, joga, espera, convidada], AGORA)).toEqual({
      joga,
      sai: [pediu, espera, convidada],
    });
  });

  it.each<SituacaoDaParticipacao>([
    'recusado',
    'cancelado',
    'convite-recusado',
    'convite-expirado',
    'convite-cancelado',
  ])('quem já não está na outra não conta: %s', (situacao) => {
    expect(noHorario(ESTA, [lugar(situacao)], AGORA)).toEqual({ joga: null, sai: [] });
  });

  it('não conta a própria partida, nem as de outro horário', () => {
    const aPropria = { ...lugar('confirmado'), partida: ESTA };
    const depois = lugar('confirmado', { inicio: new Date('2026-12-25T01:00:00Z') });
    const pedidoDepois = lugar('pendente', { inicio: new Date('2026-12-25T01:00:00Z') });
    expect(noHorario(ESTA, [aPropria, depois, pedidoDepois], AGORA)).toEqual({
      joga: null,
      sai: [],
    });
  });

  it('com o outro jogo em andamento, quem joga está ocupado, e o pedido já não vale', () => {
    const durante = new Date('2026-12-24T22:30:00Z');
    const joga = lugar('confirmado');
    expect(
      noHorario(ESTA, [joga, lugar('pendente'), lugar('espera'), lugar('convidado')], durante),
    ).toEqual({ joga, sai: [] });
  });

  it('o convite vencido não conta, mesmo antes de o relógio passar', () => {
    const noPrazo = new Date('2026-12-23T23:00:00Z');
    expect(noHorario(ESTA, [lugar('convidado')], noPrazo).sai).toEqual([]);
  });
});

describe('sairPorOutra (RN-37)', () => {
  it.each<[SituacaoDaParticipacao, SituacaoDaParticipacao]>([
    ['pendente', 'cancelado'],
    ['espera', 'cancelado'],
    ['convidado', 'convite-recusado'],
  ])('%s vira %s, e o resto fica', (antes, depois) => {
    const { minha } = lugar(antes);
    expect(sairPorOutra(minha)).toEqual({ ...minha, situacao: depois });
  });
});
