import { faltamParaOMinimo, type Partida } from '../../dominio/partida/partida.js';
import type { Avisos } from './avisos.js';

/**
 * Quando a partida atinge o mínimo, quem já estava confirmado fica sabendo (RN-18). Quem acabou de
 * entrar recebe o próprio aviso, e quem fez a mudança viu na tela.
 */
export async function avisarSeFechou(
  avisos: Avisos,
  antes: Partida,
  depois: Partida,
  quemMudou: string,
  agora: Date,
): Promise<void> {
  if (faltamParaOMinimo(antes) === 0 || faltamParaOMinimo(depois) > 0) {
    return;
  }
  const avisados = antes.confirmados
    .map(({ pessoaId }) => pessoaId)
    .filter((pessoaId) => pessoaId !== quemMudou);
  await avisos.avisar(avisados, { tipo: 'partida-confirmada', codigo: depois.codigo }, agora);
}
