import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AcaoPendenteService } from './acao-pendente.service';
import { SessaoService } from './sessao.service';

/** Sem login, guarda a rota e manda para /entrar. Depois do login, a pessoa volta (RN-02). */
export const exigeLogin: CanActivateFn = (_rota, { url }) => {
  if (inject(SessaoService).logada()) {
    return true;
  }
  inject(AcaoPendenteService).guardar({ rota: url });
  return inject(Router).parseUrl('/entrar');
};
