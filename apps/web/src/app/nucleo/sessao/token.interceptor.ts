import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SessaoService } from './sessao.service';

/**
 * Põe o token nas chamadas à API do Voleka, e só nelas. A que já leva um, como a de sair, vai como
 * está. Se ele não vale mais, encerra a sessão.
 */
export const tokenInterceptor: HttpInterceptorFn = (pedido, seguir) => {
  const sessao = inject(SessaoService);
  const router = inject(Router);
  const token = sessao.token();

  const daApi = pedido.url.startsWith(`${environment.apiUrl}/`);
  if (token === null || !daApi || pedido.headers.has('Authorization')) {
    return seguir(pedido);
  }
  return seguir(pedido.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (erro: unknown) => {
        const recusado = erro instanceof HttpErrorResponse && erro.status === 401;
        // A pessoa pode ter entrado de novo enquanto esta resposta vinha.
        if (recusado && sessao.token() === token) {
          sessao.esquecer();
          abrirDeNovo(router);
        }
      },
    }),
  );
};

/** Passa de novo pela rota aberta, e as que exigem login mandam a pessoa para /entrar. */
function abrirDeNovo(router: Router): void {
  const destino = router.currentNavigation()?.extractedUrl ?? router.url;
  void router.navigateByUrl(destino, { onSameUrlNavigation: 'reload' });
}
