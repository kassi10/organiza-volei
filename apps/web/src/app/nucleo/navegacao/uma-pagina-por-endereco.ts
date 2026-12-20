import { type ActivatedRouteSnapshot, BaseRouteReuseStrategy } from '@angular/router';

/**
 * De uma partida para outra, a página abre do zero. O padrão do Angular aproveita a que está
 * aberta, e ela continuaria mostrando a partida anterior. Os passos de criar são só `?passo=`, e
 * continuam na mesma página.
 */
export class UmaPaginaPorEndereco extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    proxima: ActivatedRouteSnapshot,
    atual: ActivatedRouteSnapshot,
  ): boolean {
    return (
      super.shouldReuseRoute(proxima, atual) &&
      JSON.stringify(proxima.params) === JSON.stringify(atual.params)
    );
  }
}
