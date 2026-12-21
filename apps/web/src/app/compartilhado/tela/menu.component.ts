import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * O menu de baixo, preso no pé da tela: nas abas e nas telas fora delas (RN-102 e D-63). A altura
 * é fixa, em --vk-altura-do-menu, para a ação no pé das telas (pe.scss) ficar logo acima dele.
 */
@Component({
  selector: 'vk-menu',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Principal">
      <a routerLink="/jogos" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
        </svg>
        <span>Jogos</span>
      </a>
      <a routerLink="/minhas-partidas" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M4 10h16M8 3v4M16 3v4" />
        </svg>
        <span>Minhas partidas</span>
      </a>
      <a routerLink="/perfil" routerLinkActive="atual" ariaCurrentWhenActive="page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="10" r="3" />
          <path d="M6.5 19a6 6 0 0 1 11 0" />
        </svg>
        <span>Perfil</span>
      </a>
    </nav>
  `,
  styles: `
    :host {
      bottom: 0;
      display: block;
      flex: none;
      position: sticky;
      z-index: 1;
    }

    nav {
      background: #fff;
      border-top: 1px solid var(--vk-linha);
      display: flex;
      height: calc(var(--vk-altura-do-menu) + env(safe-area-inset-bottom));
      justify-content: center;
      padding-bottom: env(safe-area-inset-bottom);
    }

    a {
      align-items: center;
      color: var(--vk-neutro);
      display: flex;
      flex: 1;
      flex-direction: column;
      font-size: 0.75rem;
      font-weight: 500;
      gap: 0.125rem;
      justify-content: center;
      line-height: 1rem;
      max-width: 13rem;
      min-width: 0;
      padding: 0 0.25rem;
      text-decoration: none;

      &.atual {
        color: var(--vk-azul);
      }

      &:focus-visible {
        outline-offset: -2px;
      }
    }

    // Uma linha só, para a altura do menu não mudar com a fonte grande
    span {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    svg {
      fill: none;
      flex: none;
      height: 1.5rem;
      stroke: currentcolor;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: 2;
      width: 1.5rem;
    }
  `,
})
export class MenuComponent {}
