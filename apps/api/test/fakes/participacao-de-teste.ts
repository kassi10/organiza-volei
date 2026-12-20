import type { Participacao } from '../../src/dominio/participacao/participacao.js';

/** O pedido da pessoa-2 para a partida de partidaDeTeste(), feito em 19/12/2026 às 13h UTC. */
export function participacaoDeTeste(mudancas: Partial<Participacao> = {}): Participacao {
  return {
    partidaId: 'partida-1',
    pessoaId: 'pessoa-2',
    situacao: 'pendente',
    posicoes: ['central'],
    mensagem: null,
    pedidoEm: new Date('2026-12-19T13:00:00Z'),
    respondidoPor: null,
    respondidoEm: null,
    motivo: null,
    desde: null,
    convidadoPor: null,
    convidadoEm: null,
    convites: 0,
    ...mudancas,
  };
}
