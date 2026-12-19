import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LogoComponent } from '../../compartilhado/logo/logo.component';

/** O esqueleto do app: cabeçalho com o logo, a tela aberta e as três abas (RN-102 e D-63). */
@Component({
  selector: 'vk-abas',
  imports: [LogoComponent, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header><vk-logo /></header>

    <main><router-outlet /></main>

    <nav aria-label="Principal">
      <a routerLink="/jogos" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
        </svg>
        Jogos
      </a>
      <a routerLink="/minhas-partidas" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M4 10h16M8 3v4M16 3v4" />
        </svg>
        Minhas partidas
      </a>
      <a routerLink="/perfil" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="10" r="3" />
          <path d="M6.5 19a6 6 0 0 1 11 0" />
        </svg>
        Perfil
      </a>
    </nav>
  `,
  styleUrl: './abas.page.scss',
})
export class AbasPage {}
