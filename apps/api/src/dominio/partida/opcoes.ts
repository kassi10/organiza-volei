export type Modalidade = 'quadra' | 'areia' | 'futevolei';
export type Categoria = 'masculino' | 'feminino' | 'misto';
export type Nivel = 'iniciante' | 'intermediario' | 'avancado';
/** Um nível só tem o mesmo valor nos dois lados. Livre é null: aceita todos. */
export type FaixaDeNivel = { de: Nivel; ate: Nivel } | null;
export type Formato = '2x2' | '4x4' | '5x5' | '6x6';
export type JeitoDeJogar = 'rodizio' | 'levantador' | 'posicoes';

/** O que o grupo combinou para o jogo. Fica null o que não existe naquela modalidade. */
export interface OpcoesDoJogo {
  modalidade: Modalidade;
  formato: Formato;
  jeitoDeJogar: JeitoDeJogar | null;
  bloqueioContaToque: boolean | null;
  usaLibero: boolean | null;
}

/** Do mais baixo para o mais alto. */
export const NIVEIS: readonly Nivel[] = ['iniciante', 'intermediario', 'avancado'];

const FORMATOS: Record<Modalidade, readonly Formato[]> = {
  quadra: ['6x6', '4x4'],
  areia: ['2x2', '4x4', '5x5', '6x6'],
  futevolei: ['2x2', '4x4'],
};

/** RN-115 */
export function aceitaFormato(modalidade: Modalidade, formato: Formato): boolean {
  return FORMATOS[modalidade].includes(formato);
}

/** RN-113 */
export function temJeitoDeJogar(modalidade: Modalidade, formato: Formato): boolean {
  return (
    modalidade === 'quadra' || (modalidade === 'areia' && (formato === '5x5' || formato === '6x6'))
  );
}

/** RN-107 e RN-109 */
export function pedePosicao({ jeitoDeJogar }: OpcoesDoJogo): boolean {
  return jeitoDeJogar === 'levantador' || jeitoDeJogar === 'posicoes';
}

/** Cada opção está preenchida quando existe, e vazia quando não existe (RN-113, RN-115 e RN-116). */
export function opcoesCoerentes(opcoes: OpcoesDoJogo): boolean {
  const { modalidade, formato, jeitoDeJogar, bloqueioContaToque, usaLibero } = opcoes;
  return (
    aceitaFormato(modalidade, formato) &&
    (jeitoDeJogar !== null) === temJeitoDeJogar(modalidade, formato) &&
    (bloqueioContaToque !== null) === (modalidade !== 'futevolei') &&
    (usaLibero !== null) === pedePosicao(opcoes)
  );
}
