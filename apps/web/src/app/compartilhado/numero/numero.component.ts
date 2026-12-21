import { Component, computed, input, output } from '@angular/core';
import { CampoComponent } from '../campo/campo.component';
import { EntradaDirective } from '../campo/entrada.directive';

/** Um número inteiro, com botões de menos e mais. Só avisa valores dentro do limite. */
@Component({
  selector: 'vk-numero',
  imports: [CampoComponent, EntradaDirective],
  template: `
    <vk-campo [nome]="nome()" [rotulo]="rotulo()" [erro]="erro()">
      <div>
        <button
          type="button"
          [attr.aria-label]="'Diminuir ' + rotuloNoMeio()"
          [disabled]="valor() <= de()"
          (click)="mudou.emit(valor() - 1)"
        >
          −
        </button>
        <input
          #campo
          vkEntrada
          type="text"
          inputmode="numeric"
          autocomplete="off"
          maxlength="2"
          [value]="valor()"
          (input)="digitar(campo)"
          (change)="campo.value = '' + valor()"
        />
        <button
          type="button"
          [attr.aria-label]="'Aumentar ' + rotuloNoMeio()"
          [disabled]="valor() >= ate()"
          (click)="mudou.emit(valor() + 1)"
        >
          +
        </button>
      </div>
    </vk-campo>
  `,
  styles: `
    div {
      display: flex;
      width: 100%;
    }

    button {
      background: #fff;
      border: 1px solid var(--vk-borda);
      color: var(--vk-azul);
      cursor: pointer;
      flex: none;
      font: inherit;
      font-size: 1.375rem;
      height: 3rem;
      padding: 0;
      width: 2.75rem;

      &:first-child {
        border-radius: 0.625rem 0 0 0.625rem;
      }

      &:last-child {
        border-radius: 0 0.625rem 0.625rem 0;
      }

      &:disabled {
        background: var(--vk-linha);
        color: var(--vk-neutro);
        cursor: default;
      }
    }

    input {
      border-left: 0;
      border-radius: 0;
      border-right: 0;
      font-size: 1.125rem;
      font-weight: 700;
      padding: 0;
      text-align: center;
    }

    :focus-visible {
      position: relative;
    }
  `,
})
export class NumeroComponent {
  /** Também é o id do campo. */
  readonly nome = input.required<string>();
  readonly rotulo = input.required<string>();
  readonly valor = input.required<number>();
  readonly de = input.required<number>();
  readonly ate = input.required<number>();
  readonly erro = input<string | null>(null);

  readonly mudou = output<number>();

  protected readonly rotuloNoMeio = computed(() => this.rotulo().toLowerCase());

  /** Abaixo do limite, a pessoa pode estar no meio do número: o 1 de 12. Acima, fica no limite. */
  protected digitar(campo: HTMLInputElement): void {
    const digitado = Number(campo.value);
    if (!Number.isInteger(digitado) || digitado < this.de()) {
      return;
    }
    const valor = Math.min(digitado, this.ate());
    if (valor !== digitado) {
      campo.value = String(valor);
    }
    this.mudou.emit(valor);
  }
}
