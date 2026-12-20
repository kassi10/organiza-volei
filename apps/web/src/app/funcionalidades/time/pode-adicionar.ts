import type { PartidaDaApi } from '@voleka/contratos';
import { jaComecou } from '../../compartilhado/partida/horario';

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
    return partida.vagasRestantes === 0 ? 'Não há vaga para convidar mais ninguém.' : null;
  }
  if (!partida.souOrganizador) {
    return 'Só quem criou a partida pode mudar quem organiza.';
  }
  return partida.coOrganizadores!.length >= MAXIMO_DE_CO_ORGANIZADORES
    ? `Uma partida tem até ${MAXIMO_DE_CO_ORGANIZADORES} co-organizadores.`
    : null;
}
