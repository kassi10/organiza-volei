import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessaoService } from './sessao.service';
import { SinoComponent } from './sino.component';

/** O sino e quem está logado neste aparelho, no canto do cabeçalho. Sem login, o caminho para entrar. */
@Component({
  selector: 'vk-quem-sou',
  imports: [RouterLink, SinoComponent],
  template: `
    @if (sessao.pessoa(); as pessoa) {
      <vk-sino />
      <a routerLink="/perfil" [attr.aria-label]="'Seu perfil: ' + pessoa.nome">
        <span class="inicial" aria-hidden="true">{{ inicial() }}</span>
        <span class="nome">{{ primeiroNome() }}</span>
      </a>
    } @else if (!sessao.logada()) {
      <a routerLink="/entrar">Entrar</a>
    }
  `,
  styles: `
    :host {
      align-items: center;
      display: flex;
      gap: 0.25rem;
      margin-left: auto;
      min-width: 0;
    }

    a {
      align-items: center;
      color: #fff;
      display: flex;
      font-weight: 500;
      gap: 0.5rem;
      min-height: 2.75rem;
      min-width: 0;
      text-decoration: none;

      &:focus-visible {
        outline-color: #fff;
      }
    }

    .inicial {
      align-items: center;
      background: var(--vk-amarelo);
      border-radius: 50%;
      color: var(--vk-azul-noite);
      display: flex;
      flex: none;
      font-weight: 700;
      height: 2rem;
      justify-content: center;
      width: 2rem;
    }

    .nome {
      max-width: 9rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
})
export class QuemSouComponent {
  protected readonly sessao = inject(SessaoService);
  protected readonly primeiroNome = computed(
    () => this.sessao.pessoa()!.nome.trim().split(/\s+/)[0],
  );
  protected readonly inicial = computed(() => [...this.primeiroNome()][0]?.toUpperCase());
}
