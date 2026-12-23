import type { PartidaDaApi } from '@voleka/contratos';
import { jaComecou } from '../../compartilhado/partida/horario';
import { vagasParaNovos } from '../../compartilhado/partida/nomes';

export type Papel = 'fixo' | 'co-organizador';

const MAXIMO_DE_CO_ORGANIZADORES = 5;

/** Por que esta pessoa não pode adicionar ninguém agora, ou null se pode (RN-22, RN-25 e D-111). */
export function impedimentoPara(papel: Papel, partida: PartidaDaApi): string | null {
  if (!partida.souAdmin) {
    return 'Só quem organiza a partida pode adicionar pessoas.';
  }
  if (jaComecou(partida)) {
    return 'Este jogo já começou.';
  }
  if (papel === 'fixo') {
    if (partida.vagasRestantes === 0) {
      return 'Não há vaga para convidar mais ninguém.';
    }
    return vagasParaNovos(partida) === 0
      ? 'As vagas livres são de quem está na lista de espera.'
      : null;
  }
  if (!partida.souOrganizador) {
    return 'Só o organizador pode mudar quem organiza.';
  }
  return partida.coOrganizadores!.length >= MAXIMO_DE_CO_ORGANIZADORES
    ? `Uma partida tem até ${MAXIMO_DE_CO_ORGANIZADORES} co-organizadores.`
    : null;
}
