import { lerObjeto, lerUuid, valorErrado } from './ler-corpo.js';

/** Bem mais que as pessoas de uma partida de 40 vagas. */
const MAXIMO_POR_VEZ = 200;

/** A lista de ids do corpo, em { pessoas }. */
export function lerPessoas(corpo: unknown): string[] {
  const { pessoas } = lerObjeto(corpo, 'corpo');
  if (!Array.isArray(pessoas) || pessoas.length > MAXIMO_POR_VEZ) {
    throw valorErrado('pessoas');
  }
  return pessoas.map((id: unknown) => lerUuid({ pessoas: id }, 'pessoas'));
}
