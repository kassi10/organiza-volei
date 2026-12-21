import type { TextoParaCopiar } from '../copiar/copiar.component';

/** O endereço da partida, que vai para o grupo. */
export function linkDa(codigo: string): string {
  return `${location.origin}/p/${codigo}`;
}

export function copiarLinkDa(codigo: string): TextoParaCopiar {
  return { botao: 'Copiar link', texto: linkDa(codigo), aviso: 'Link copiado' };
}
