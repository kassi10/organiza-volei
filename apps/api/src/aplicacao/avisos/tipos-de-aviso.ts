export type TipoDeAviso =
  | 'pedidos'
  | 'confirmado'
  | 'espera'
  | 'recusado'
  | 'partida-confirmada'
  | 'convidado'
  | 'saiu-das-outras'
  | 'removido'
  | 'vaga-aberta'
  | 'nova-organizacao';

/** Como alguém deixou a vaga. */
export type ComoSaiu = 'desistiu' | 'removido' | 'recusou' | 'venceu';
