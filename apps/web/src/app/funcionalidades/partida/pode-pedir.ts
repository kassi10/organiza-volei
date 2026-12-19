import type { PartidaDaApi } from '@voleka/contratos';
import { jaComecou } from '../../compartilhado/partida/horario';

/** Quem não está na partida pode pedir até o jogo começar (documento 05, seção 5.2). */
export function podePedir(partida: PartidaDaApi): boolean {
  return (
    partida.minha === null &&
    !partida.souAdmin &&
    partida.situacao !== 'encerrada' &&
    !jaComecou(partida)
  );
}
