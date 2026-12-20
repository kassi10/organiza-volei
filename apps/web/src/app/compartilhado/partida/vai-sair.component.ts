import { Component, input } from '@angular/core';
import type { OutroJogo } from '@voleka/contratos';
import { LUGAR_LA, nomeDoOutroJogo } from './outro-jogo';

/** De onde a pessoa sai ao ser confirmada numa partida (RN-37). O conteúdo é o título da lista. */
@Component({
  selector: 'vk-vai-sair',
  template: `
    <ng-content />
    <ul>
      @for (jogo of jogos(); track jogo.codigo) {
        <li>{{ nomeDoOutroJogo(jogo) }} ({{ LUGAR_LA[jogo.situacao] }})</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }

    ul {
      margin: 0.375rem 0 0;
      padding-left: 1.25rem;
    }
  `,
})
export class VaiSairComponent {
  readonly jogos = input.required<readonly OutroJogo[]>();

  protected readonly LUGAR_LA = LUGAR_LA;
  protected readonly nomeDoOutroJogo = nomeDoOutroJogo;
}
