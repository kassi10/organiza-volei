import type { MeuLugar, PartidaDaApi } from '@voleka/contratos';
import { jaComecou } from '../../compartilhado/partida/horario';

/** A ação de quem tocou em Quero jogar sem login, e que continua depois dele (D-31). */
export const QUERO_JOGAR = 'jogar';

/** Quem pediu, ou está na lista de espera, ainda pode sair (RN-32 e RN-73). */
export function esperaVaga({ situacao }: MeuLugar): boolean {
  return situacao === 'pendente' || situacao === 'espera';
}

/**
 * Quem não está na partida, nem confirmado em outra no mesmo horário, pode pedir até o jogo começar
 * (documento 05, seção 5.2).
 */
export function podePedir(partida: PartidaDaApi): boolean {
  return (
    partida.minha === null &&
    !partida.souAdmin &&
    partida.situacao !== 'encerrada' &&
    !jaComecou(partida) &&
    !partida.outroJogo
  );
}
