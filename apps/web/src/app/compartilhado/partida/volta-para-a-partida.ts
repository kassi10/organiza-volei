import { Location } from '@angular/common';
import { computed, DestroyRef, inject, type Signal } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Para as telas que abrem em cima da página da partida e voltam para ela no fim. Criar junto com a
 * tela, enquanto a navegação que a abriu ainda está em andamento.
 */
export class VoltaParaAPartida {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly tela = inject(DestroyRef);
  private readonly anterior = this.router
    .currentNavigation()
    ?.previousNavigation?.finalUrl?.toString();

  readonly rota = computed(() => `/p/${this.codigo()}`);
  readonly veioDaPartida = computed(() => this.anterior === this.rota());

  constructor(private readonly codigo: Signal<string>) {}

  /** Sem deixar a tela no caminho do botão voltar. */
  async ir(): Promise<void> {
    if (this.tela.destroyed) {
      return; // A pessoa já saiu daqui enquanto a resposta vinha.
    }
    if (this.veioDaPartida()) {
      this.location.back();
      return;
    }
    await this.router.navigateByUrl(this.rota(), { replaceUrl: true });
  }
}
