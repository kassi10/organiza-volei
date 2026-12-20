import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { OutroJogo } from '@voleka/contratos';
import { nomeDoOutroJogo } from './outro-jogo';

/** Por que a pessoa não pode entrar numa partida, com o caminho para a outra (RN-35). */
@Component({
  selector: 'vk-ja-joga',
  imports: [RouterLink],
  template: `
    Você já está confirmado em
    <a [routerLink]="['/p', jogo().codigo]">{{ nomeDoOutroJogo(jogo()) }}</a>, nesse horário.
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class JaJogaComponent {
  readonly jogo = input.required<OutroJogo>();

  protected readonly nomeDoOutroJogo = nomeDoOutroJogo;
}
