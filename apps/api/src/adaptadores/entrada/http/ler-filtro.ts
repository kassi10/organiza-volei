import type { PedidoDeJogos } from '../../../aplicacao/partida/listar-jogos.js';
import type { DiaDoFiltro } from '../../../dominio/partida/filtro-de-jogos.js';
import { NIVEIS } from '../../../dominio/partida/opcoes.js';
import { instanteEmChapeco } from '../../../dominio/tempo/instante-em-chapeco.js';
import { lerOpcao, valorErrado } from './ler-corpo.js';
import { CATEGORIAS, MODALIDADES } from './ler-nova-partida.js';

const DIAS = ['hoje', 'amanha', '7dias'] as const;
const PERIODOS = ['manha', 'tarde', 'noite'] as const;

/** Os filtros vêm no endereço: ?modalidade=areia&dia=hoje. O que não veio é "tanto faz". */
export function lerFiltro(consulta: Record<string, unknown>): PedidoDeJogos {
  return {
    modalidade: lerSeVeio(consulta, 'modalidade', MODALIDADES),
    categoria: lerSeVeio(consulta, 'categoria', CATEGORIAS),
    nivel: lerSeVeio(consulta, 'nivel', NIVEIS),
    dia: lerDia(consulta),
    periodo: lerSeVeio(consulta, 'periodo', PERIODOS),
  };
}

function lerSeVeio<Opcao extends string>(
  consulta: Record<string, unknown>,
  campo: string,
  opcoes: readonly Opcao[],
): Opcao | null {
  return consulta[campo] === undefined ? null : lerOpcao(consulta, campo, opcoes);
}

function lerDia({ dia }: Record<string, unknown>): DiaDoFiltro | null {
  if (dia === undefined) {
    return null;
  }
  const pronto = DIAS.find((um) => um === dia);
  if (pronto) {
    return pronto;
  }
  if (typeof dia !== 'string' || !instanteEmChapeco(dia, '00:00')) {
    throw valorErrado('dia');
  }
  return { data: dia };
}
