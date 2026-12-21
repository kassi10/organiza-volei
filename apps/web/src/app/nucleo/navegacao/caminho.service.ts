import { Location } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

/**
 * Sabe se a tela anterior do histórico é do app. O tamanho do histórico não serve: ele soma o que
 * veio antes do app e as telas que ficaram para a frente depois de um "voltar".
 *
 * Cada tela guarda o seu lugar no próprio histórico, para ele continuar certo se a pessoa recarregar
 * a página. Nasce junto com o app, para ver a primeira navegação.
 */
@Injectable({ providedIn: 'root' })
export class CaminhoService {
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  private readonly lugar = signal(this.lugarGuardado());
  private url: string | null = null;

  readonly temAnterior = computed(() => this.lugar() > 0);
  /** Quantas telas do app vêm antes desta no histórico. */
  readonly telasAntes = this.lugar.asReadonly();

  constructor() {
    this.router.events.subscribe((evento) => {
      if (evento instanceof NavigationStart && evento.navigationTrigger === 'popstate') {
        // O navegador já está na tela de destino, mesmo que ela leve a outra.
        this.lugar.set(this.lugarGuardado());
      }
      if (evento instanceof NavigationEnd) {
        this.chegou(evento.urlAfterRedirects);
      }
    });
  }

  private chegou(url: string): void {
    const navegacao = this.router.currentNavigation();
    const telaNova =
      this.url !== null &&
      this.url !== url &&
      navegacao?.trigger !== 'popstate' &&
      !navegacao?.extras.replaceUrl;
    if (telaNova) {
      this.lugar.update((lugar) => lugar + 1);
    }
    this.url = url;
    const estado = (this.location.getState() ?? {}) as object;
    this.location.replaceState(this.location.path(true), '', { ...estado, lugar: this.lugar() });
  }

  private lugarGuardado(): number {
    return (this.location.getState() as { lugar?: number } | null)?.lugar ?? 0;
  }
}
