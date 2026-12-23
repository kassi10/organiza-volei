import { adminsDa, type Partida } from '../../dominio/partida/partida.js';
import type { Avisos } from './avisos.js';
import type { ComoSaiu } from './tipos-de-aviso.js';

/** Quem deixou a vaga, como, e quem ficou com a organização, se ela mudou. */
export interface Saida {
  quem: string;
  como: ComoSaiu;
  assumiu?: string;
}

/**
 * Conta aos admins que alguém deixou a vaga (RN-75 e RN-80). Quem fez a mudança já sabe, e quem
 * assume a organização recebe o próprio aviso.
 */
export async function avisarVagaAberta(
  avisos: Avisos,
  partida: Partida,
  saida: Saida,
  quemMudou: string | null,
  agora: Date,
): Promise<void> {
  const { codigo } = partida;
  const avisados = adminsDa(partida).filter(
    (id) => id !== quemMudou && id !== saida.quem && id !== saida.assumiu,
  );
  await avisos.avisar(avisados, { tipo: 'vaga-aberta', codigo, ...saida }, agora);
  if (saida.assumiu) {
    await avisos.avisar([saida.assumiu], { tipo: 'nova-organizacao', codigo, ...saida }, agora);
  }
}
