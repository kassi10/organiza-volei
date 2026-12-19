import type { Opcao } from '../../compartilhado/escolha/escolha.component';

/** As opções na ordem em que os nomes foram escritos. */
export function opcoesDe<T extends string>(nomes: Record<T, string>): Opcao<T>[] {
  return (Object.entries(nomes) as [T, string][]).map(([valor, nome]) => ({ valor, nome }));
}
