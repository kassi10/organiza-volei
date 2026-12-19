import type { Routes } from '@angular/router';
import { AbasPage } from './nucleo/abas/abas.page';

export const routes: Routes = [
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
        loadComponent: () =>
          import('./funcionalidades/minhas-partidas/minhas-partidas.page').then(
            (m) => m.MinhasPartidasPage,
          ),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./funcionalidades/perfil/perfil.page').then((m) => m.PerfilPage),
      },
    ],
  },
];
