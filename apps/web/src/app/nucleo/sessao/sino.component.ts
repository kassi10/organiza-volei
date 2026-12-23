import { Component, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessaoService } from './sessao.service';
import { SinoService } from './sino.service';

/** O sino do cabeçalho, com quantas notificações são novas (RN-133). */
@Component({
  selector: 'vk-sino',
  imports: [RouterLink],
  host: { '(document:visibilitychange)': 'aoVoltar()' },
  template: `
    <a routerLink="/notificacoes" [attr.aria-label]="rotulo()">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20a2 2 0 0 0 4 0" />
      </svg>
      @if (sino.novas() > 0) {
        <span class="novas" aria-hidden="true">{{ sino.novas() > 9 ? '9+' : sino.novas() }}</span>
      }
    </a>
  `,
  styles: `
    a {
      align-items: center;
      color: #fff;
      display: flex;
      height: 2.75rem;
      justify-content: center;
      position: relative;
      width: 2.75rem;

      &:focus-visible {
        outline-color: #fff;
      }
    }

    svg {
      fill: none;
      height: 1.5rem;
      stroke: currentColor;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: 1.75;
      width: 1.5rem;
    }

    .novas {
      background: var(--vk-amarelo);
      border-radius: 999px;
      color: var(--vk-azul-noite);
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1.125rem;
      min-width: 1.125rem;
      padding: 0 0.25rem;
      position: absolute;
      right: 0.125rem;
      text-align: center;
      top: 0.25rem;
    }
  `,
})
export class SinoComponent {
  private readonly sessao = inject(SessaoService);
  protected readonly sino = inject(SinoService);

  protected readonly rotulo = computed(() => {
    const novas = this.sino.novas();
    return novas === 0
      ? 'Notificações'
      : `Notificações, ${novas} ${novas === 1 ? 'nova' : 'novas'}`;
  });

  constructor() {
    effect(() => {
      this.sessao.token();
      untracked(() => void this.sino.atualizar());
    });
  }

  protected aoVoltar(): void {
    if (document.visibilityState === 'visible') {
      void this.sino.atualizar();
    }
  }
}
