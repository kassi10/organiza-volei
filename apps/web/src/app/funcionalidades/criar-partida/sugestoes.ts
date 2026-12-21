import type { Formato, JeitoDeJogar, Modalidade, Nivel, Posicao } from '@voleka/contratos';

/** Os formatos de cada modalidade. O primeiro é o padrão (RN-115). */
export const FORMATOS: Record<Modalidade, readonly Formato[]> = {
  quadra: ['6x6', '4x4'],
  areia: ['2x2', '4x4', '5x5', '6x6'],
  futevolei: ['2x2', '4x4'],
};

/** RN-113 */
export function temJeitoDeJogar(modalidade: Modalidade, formato: Formato): boolean {
  return (
    modalidade === 'quadra' || (modalidade === 'areia' && (formato === '5x5' || formato === '6x6'))
  );
}

/** RN-109 */
export function pedePosicao(jeito: JeitoDeJogar | null): boolean {
  return jeito === 'levantador' || jeito === 'posicoes';
}

/** RN-107 */
export function posicoesPossiveis(jeito: JeitoDeJogar | null, usaLibero: boolean): Posicao[] {
  if (jeito === 'levantador') {
    return ['levantador', 'resto', 'qualquer'];
  }
  if (jeito === 'posicoes') {
    const libero: Posicao[] = usaLibero ? ['libero'] : [];
    return ['levantador', 'ponteiro', 'central', 'oposto', ...libero, 'qualquer'];
  }
  return [];
}

/** O dobro do formato (RN-115). */
export function vagasSugeridas(formato: Formato): number {
  return Number(formato[0]) * 2;
}

/** RN-117 */
export function minimoSugerido(formato: Formato, vagas: number): number {
  return formato === '2x2' ? Math.min(4, vagas) : Math.max(vagas - 2, 2);
}

/** Em cima da hora não há sugestão, e a pessoa escolhe (RN-59). */
export function prazoSugerido(inicio: Date, agora: Date): { horasAntes: number } | null {
  const horasAntes = [24, 2].find((horas) => horasEntre(agora, inicio) > horas);
  return horasAntes ? { horasAntes } : null;
}

export function horasEntre(antes: Date, depois: Date): number {
  return (depois.getTime() - antes.getTime()) / 3_600_000;
}

export type OpcaoDeNivel = Nivel | 'livre';

const NIVEIS: readonly Nivel[] = ['iniciante', 'intermediario', 'avancado'];

/** Uma faixa não tem buraco: com iniciante e avançado, o intermediário também entra (RN-09). */
export function alternarNivel(
  marcados: readonly OpcaoDeNivel[],
  tocado: OpcaoDeNivel,
): OpcaoDeNivel[] {
  if (tocado === 'livre') {
    return ['livre'];
  }
  const indices = alternar(marcados, tocado)
    .filter((nivel) => nivel !== 'livre')
    .map((nivel) => NIVEIS.indexOf(nivel));
  return NIVEIS.slice(Math.min(...indices), Math.max(...indices) + 1);
}

/** "Jogo em qualquer" não se combina com outra posição (RN-108). */
export function alternarPosicao(marcadas: readonly Posicao[], tocada: Posicao): Posicao[] {
  return tocada === 'qualquer'
    ? ['qualquer']
    : alternar(marcadas, tocada).filter((posicao) => posicao !== 'qualquer');
}

function alternar<T>(marcadas: readonly T[], tocada: T): T[] {
  return marcadas.includes(tocada)
    ? marcadas.filter((uma) => uma !== tocada)
    : [...marcadas, tocada];
}
