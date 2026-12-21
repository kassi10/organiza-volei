import { Location } from '@angular/common';
import { inject } from '@angular/core';

/**
 * O que outra tela mandou junto com a navegação, uma vez só: recarregar ou voltar não traz de novo.
 * Não vai no endereço, e por isso o link copiado não leva. Chamar ao criar a tela.
 */
export function tirarDoEstado<T>(nome: string): T | null {
  const location = inject(Location);
  const estado = (location.getState() ?? {}) as Record<string, T | undefined>;
  const valor = estado[nome];
  if (valor === undefined) {
    return null;
  }
  location.replaceState(location.path(), '', {});
  return valor;
}
