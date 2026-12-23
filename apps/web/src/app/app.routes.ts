import type { Route, Routes } from '@angular/router';
import {
  comCadastroPendente,
  comPedidoDeCodigo,
  semLogin,
} from './funcionalidades/entrar/login-em-andamento.service';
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
    canActivate: [semLogin],
    loadComponent: () => import('./funcionalidades/entrar/entrar.page').then((m) => m.EntrarPage),
  },
  {
    path: 'entrar/codigo',
    canActivate: [semLogin, comPedidoDeCodigo],
    loadComponent: () => import('./funcionalidades/entrar/codigo.page').then((m) => m.CodigoPage),
  },
  {
    path: 'cadastro',
    canActivate: [semLogin, comCadastroPendente],
    loadComponent: () =>
      import('./funcionalidades/entrar/cadastro.page').then((m) => m.CadastroPage),
  },
  {
    path: 'termos',
    loadComponent: () => import('./funcionalidades/termos/termos.page').then((m) => m.TermosPage),
  },
  {
    path: 'privacidade',
    loadComponent: () =>
      import('./funcionalidades/termos/privacidade.page').then((m) => m.PrivacidadePage),
  },
  {
    path: 'partidas/nova',
    ...COM_LOGIN,
    loadComponent: () =>
      import('./funcionalidades/criar-partida/criar-partida.page').then((m) => m.CriarPartidaPage),
  },
  {
    path: 'notificacoes',
    ...COM_LOGIN,
    loadComponent: () =>
      import('./funcionalidades/notificacoes/notificacoes.page').then((m) => m.NotificacoesPage),
  },
  {
    path: 'painel',
    ...COM_LOGIN,
    loadComponent: () => import('./funcionalidades/painel/painel.page').then((m) => m.PainelPage),
  },
  {
    path: 'p/:codigo',
    loadComponent: () =>
      import('./funcionalidades/partida/partida.page').then((m) => m.PartidaPage),
  },
  {
    path: 'p/:codigo/pedir',
    ...COM_LOGIN,
    loadComponent: () => import('./funcionalidades/partida/pedir.page').then((m) => m.PedirPage),
  },
  {
    path: 'p/:codigo/pedidos',
    ...COM_LOGIN,
    loadComponent: () =>
      import('./funcionalidades/pedidos/pedidos.page').then((m) => m.PedidosPage),
  },
  {
    path: 'p/:codigo/fixos',
    ...COM_LOGIN,
    data: { papel: 'fixo' },
    loadComponent: () =>
      import('./funcionalidades/time/adicionar.page').then((m) => m.AdicionarPage),
  },
  {
    path: 'p/:codigo/organizadores',
    ...COM_LOGIN,
    data: { papel: 'co-organizador' },
    loadComponent: () =>
      import('./funcionalidades/time/adicionar.page').then((m) => m.AdicionarPage),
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
