import { Component } from '@angular/core';

/** Logo provisório (D-70): "Voleka" em Fredoka, com a bola amarela em cima do "a". */
@Component({
  selector: 'vk-logo',
  host: { role: 'img', 'aria-label': 'Voleka' },
  template: `Volek<span class="a">a</span>`,
  styles: `
    :host {
      color: #fff;
      font-family: Fredoka, sans-serif;
      font-size: 1.5rem;
      font-weight: 600;
      line-height: 1;
    }

    .a {
      position: relative;
    }

    .a::before {
      background: var(--vk-amarelo);
      border-radius: 50%;
      content: '';
      height: 0.26em;
      left: 50%;
      position: absolute;
      top: 0.02em;
      transform: translateX(-50%);
      width: 0.26em;
    }
  `,
})
export class LogoComponent {}
