import { afterNextRender, Component, ElementRef, inject } from '@angular/core';

/** Mensagem de erro que o leitor de tela lê assim que aparece, e que vem para a parte visível. */
@Component({
  selector: 'vk-erro',
  host: { role: 'alert' },
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.4v.1" />
    </svg>
    <span><ng-content /></span>
  `,
  styles: `
    :host {
      color: var(--vk-perigo);
      display: flex;
      font-size: 0.9375rem;
      font-weight: 500;
      gap: 0.5rem;
      /* O que fica preso no alto e no pé da tela não cobre a mensagem. */
      scroll-margin: 5rem 0 7rem;
    }

    svg {
      fill: none;
      flex: none;
      height: 1.25rem;
      margin-top: 0.0625rem;
      stroke: currentcolor;
      stroke-linecap: round;
      stroke-width: 2;
      width: 1.25rem;
    }
  `,
})
export class ErroComponent {
  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // O botão tocado pode estar longe daqui. Se a mensagem já está à vista, nada se mexe.
    afterNextRender(() => elemento.scrollIntoView({ block: 'nearest' }));
  }
}
