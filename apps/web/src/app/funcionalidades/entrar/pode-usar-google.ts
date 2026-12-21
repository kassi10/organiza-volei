import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Navegadores dentro de outros apps, onde o Google não deixa entrar. */
const DENTRO_DE_OUTRO_APP = /; wv\)|FBAN|FBAV|Instagram/;
const IPHONE_OU_IPAD = /iPhone|iPad|iPod/;

/**
 * Diz se o login do Google termina neste navegador (Tarefa 1 do plano). Onde não termina, a tela
 * usa só o código por e-mail.
 */
export function podeUsarGoogle(userAgent: string, standalone: boolean): boolean {
  if (DENTRO_DE_OUTRO_APP.test(userAgent)) {
    return false;
  }
  if (IPHONE_OU_IPAD.test(userAgent)) {
    // No app da tela inicial, a janela do Google não consegue responder ao Voleka. E só os
    // navegadores de verdade dizem "Safari/": a tela dentro de outro app não diz.
    return !standalone && userAgent.includes('Safari/');
  }
  return true;
}

export interface AmbienteDoGoogle {
  clientId: string;
  userAgent: string;
  /** Aberto pelo ícone na tela inicial. */
  standalone: boolean;
}

export const AMBIENTE_DO_GOOGLE = new InjectionToken<AmbienteDoGoogle>('AmbienteDoGoogle', {
  factory: () => ({
    clientId: environment.googleClientId,
    userAgent: navigator.userAgent,
    standalone: matchMedia('(display-mode: standalone)').matches,
  }),
});
