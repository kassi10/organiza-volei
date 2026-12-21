import { ErroDeRegra } from '../comum/erro-de-regra.js';

/**
 * Provisória, até os textos finais (D-89 e P-07). Ao mudar os textos no site, mude também aqui
 * e em apps/web/src/app/funcionalidades/termos/versao.ts.
 */
export const VERSAO_DOS_TERMOS = 'teste-2026-12';

/** O aceite só vale para o texto atual: um celular pode estar com o site antigo guardado. */
export function conferirTermos(versao: string): void {
  if (versao !== VERSAO_DOS_TERMOS) {
    throw new ErroDeRegra('TERMOS_MUDARAM');
  }
}
