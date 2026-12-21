import type { NumeroDaSemana } from '@voleka/contratos';

/** A diferença com a semana anterior (D-120). */
export function comparacao({ semana, anterior }: NumeroDaSemana): string {
  const diferenca = semana - anterior;
  if (diferenca === 0) {
    return 'igual';
  }
  return `${diferenca > 0 ? '↑' : '↓'} ${Math.abs(diferenca)}`;
}

export function contar(numero: number, um: string, varios: string): string {
  return `${numero} ${numero === 1 ? um : varios}`;
}
