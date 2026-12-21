import { booleanAttribute, Component, input } from '@angular/core';

/** Botão ou link com cara de botão. Trava enquanto a ação está em andamento. */
@Component({
  selector: 'button[vkBotao], a[vkBotao]',
  host: {
    '[class.secundario]': 'secundario()',
    '[attr.disabled]': 'ocupado() ? "" : null',
    '[attr.aria-busy]': 'ocupado() || null',
  },
  template: `<ng-content />`,
  styles: `
    :host {
      align-items: center;
      background: var(--vk-azul);
      border: 1px solid var(--vk-azul);
      border-radius: 0.625rem;
      color: #fff;
      cursor: pointer;
      display: flex;
      font: inherit;
      font-weight: 700;
      justify-content: center;
      min-height: 3rem;
      padding: 0.5rem 1rem;
      text-decoration: none;
      width: 100%;
    }

    :host(.secundario) {
      background: #fff;
      border-color: var(--vk-borda);
      color: var(--vk-texto);
      font-weight: 500;
    }

    :host([disabled]) {
      cursor: default;
      opacity: 0.6;
    }
  `,
})
export class BotaoComponent {
  readonly secundario = input(false, { transform: booleanAttribute });
  readonly ocupado = input(false);
}
