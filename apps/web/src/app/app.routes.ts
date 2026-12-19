import type { Route, Routes } from '@angular/router';
import { AbasPage } from './nucleo/abas/abas.page';
import { exigeLogin } from './nucleo/sessao/exige-login.guard';

/** Passa pelo guard de novo quando a sessão acaba com a tela aberta. */
const COM_LOGIN: Pick<Route, 'canActivate' | 'runGuardsAndResolvers'> = {
  canActivate: [exigeLogin],
  runGuardsAndResolvers: 'always',
};

export const routes: Routes = [
  {
    path: 'entrar',
    loadComponent: () => import('./funcionalidades/entrar/entrar.page').then((m) => m.EntrarPage),
  },
  {
    path: '',
    component: AbasPage,
    children: [
      // O app sempre abre em Jogos (RN-102).
      { path: '', pathMatch: 'full', redirectTo: 'jogos' },
      {
        path: 'jogos',
        loadComponent: () => import('./funcionalidades/jogos/jogos.page').then((m) => m.JogosPage),
      },
      {
        path: 'minhas-partidas',
        ...COM_LOGIN,
        loadComponent: () =>
          import('./funcionalidades/minhas-partidas/minhas-partidas.page').then(
            (m) => m.MinhasPartidasPage,
          ),
      },
      {
        path: 'perfil',
        ...COM_LOGIN,
        loadComponent: () =>
          import('./funcionalidades/perfil/perfil.page').then((m) => m.PerfilPage),
      },
    ],
  },
];
