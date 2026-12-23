import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { SinoEmMemoria } from '../../../test/fakes/sino-em-memoria.js';
import type { NotificacaoGuardada } from '../portas/sino.js';
import { MeuSino } from './meu-sino.js';
import { textoDaNotificacao } from './texto-da-notificacao.js';

const HORA = '2026-12-19T12:00:00Z';

function guardada(mudancas: Partial<NotificacaoGuardada>): NotificacaoGuardada {
  return {
    id: 'uma',
    tipo: 'confirmado',
    codigo: 'abcde23456',
    dados: {},
    partida: { modalidade: 'areia', inicio: new Date('2026-12-24T23:00:00Z') },
    nome: null,
    criadaEm: new Date(HORA),
    lida: false,
    ...mudancas,
  };
}

describe('O sino (RN-133)', () => {
  it.each<[Partial<NotificacaoGuardada>, string]>([
    [{ tipo: 'pediu', nome: 'Bia Lima' }, 'Bia Lima pediu para participar'],
    [{ tipo: 'aceitou', nome: 'Bia Lima' }, 'Bia Lima aceitou o convite'],
    [{ tipo: 'aceitou', nome: null }, 'Alguém aceitou o convite'],
    [{ tipo: 'vaga-aberta', nome: 'Bia Lima', dados: { como: 'desistiu' } }, 'Bia Lima desistiu'],
    [
      { tipo: 'vaga-aberta', nome: 'Bia Lima', dados: { como: 'recusou' } },
      'Bia Lima recusou o convite',
    ],
    [{ tipo: 'convidado' }, 'Você recebeu um convite para jogar'],
    [{ tipo: 'convidado', dados: { oferta: true } }, 'Abriu uma vaga para você'],
    [
      { tipo: 'saiu-das-outras', dados: { saiuDeQuantas: 2 } },
      'Você saiu de 2 partidas no mesmo horário',
    ],
  ])('%o vira "%s"', (mudancas, titulo) => {
    expect(textoDaNotificacao(guardada(mudancas)).titulo).toBe(titulo);
  });

  it('leva à partida, e um pedido leva aos pedidos', () => {
    expect(textoDaNotificacao(guardada({}))).toEqual({
      titulo: 'Sua vaga está confirmada',
      jogo: 'Vôlei de areia, qui 24/12 às 20h',
      rota: '/p/abcde23456',
    });
    expect(textoDaNotificacao(guardada({ tipo: 'pediu' })).rota).toBe('/p/abcde23456/pedidos');
  });

  it('as vencidas, com mais de 30 dias, são apagadas', async () => {
    const memoria = new SinoEmMemoria();
    const sino = new MeuSino({ relogio: new RelogioFalso(HORA), sino: memoria });
    const nova = {
      pessoaId: 'ana',
      tipo: 'confirmado',
      codigo: 'x',
      quem: null,
      dados: {},
    } as const;
    await memoria.guardar([nova], new Date('2026-11-19T11:59:00Z'));
    await memoria.guardar([nova], new Date('2026-11-19T12:00:00Z'));
    await sino.apagarVencidas(new Date(HORA));
    expect(memoria.todas).toHaveLength(1);
  });
});
