import type { OutroJogo } from '@voleka/contratos';
import { formatarMomento } from './horario';
import { NOME_DA_MODALIDADE } from './nomes';

/** O lugar que a pessoa deixa na outra partida. */
export const LUGAR_LA: Record<OutroJogo['situacao'], string> = {
  confirmado: 'confirmado',
  pendente: 'pedido pendente',
  espera: 'lista de espera',
  convidado: 'convite',
};

/** 'Vôlei de areia, qui, 24/12, às 19h' */
export function nomeDoOutroJogo({ modalidade, inicio }: OutroJogo): string {
  return `${NOME_DA_MODALIDADE[modalidade]}, ${formatarMomento(inicio)}`;
}
