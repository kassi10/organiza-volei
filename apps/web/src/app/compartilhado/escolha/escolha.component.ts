import { Component, input, output } from '@angular/core';
import { CampoComponent } from '../campo/campo.component';

export interface Opcao<T> {
  valor: T;
  nome: string;
  desligada?: boolean;
}

export const SIM_OU_NAO: readonly Opcao<boolean>[] = [
  { valor: true, nome: 'Sim' },
  { valor: false, nome: 'Não' },
];

/** Um grupo de botões para marcar. Quem usa decide o que cada toque faz, e se marca um ou vários. */
@Component({
  selector: 'vk-escolha',
  imports: [CampoComponent],
  template: `
    <vk-campo #campo grupo [nome]="nome()" [rotulo]="rotulo()" [dica]="dica()" [erro]="erro()">
      <!-- O foco vai para o grupo quando falta escolher -->
      <div
        role="group"
        tabindex="-1"
        [id]="nome()"
        [attr.aria-labelledby]="nome() + '-rotulo'"
        [attr.aria-describedby]="campo.descricao()"
      >
        @for (opcao of opcoes(); track opcao.valor) {
          <button
            type="button"
            [attr.aria-pressed]="marcadas().includes(opcao.valor)"
            [disabled]="opcao.desligada"
            (click)="tocada.emit(opcao.valor)"
          >
            {{ opcao.nome }}
          </button>
        }
      </div>
    </vk-campo>
  `,
  styles: `
    div {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;

      &:focus {
        outline: none;
      }
    }

    button {
      background: #fff;
      border: 1px solid var(--vk-borda);
      border-radius: 0.625rem;
      color: inherit;
      cursor: pointer;
      font: inherit;
      font-size: 0.9375rem;
      min-height: 2.75rem;
      padding: 0.375rem 0.875rem;

      &[aria-pressed='true'] {
        background: var(--vk-azul-claro);
        border-color: var(--vk-azul);
        box-shadow: inset 0 0 0 1px var(--vk-azul);
        color: var(--vk-azul);
        font-weight: 700;
      }

      &:disabled {
        background: var(--vk-linha);
        border-color: var(--vk-linha);
        color: var(--vk-neutro);
        cursor: default;
      }
    }
  `,
})
export class EscolhaComponent<T> {
  /** Também é o id do grupo. */
  readonly nome = input.required<string>();
  readonly rotulo = input.required<string>();
  readonly opcoes = input.required<readonly Opcao<T>[]>();
  readonly marcadas = input.required<readonly (T | null)[]>();
  readonly dica = input('');
  readonly erro = input<string | null>(null);

  readonly tocada = output<T>();
}
