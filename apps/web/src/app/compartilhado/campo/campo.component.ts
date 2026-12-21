import { Component, computed, input } from '@angular/core';
import { ErroComponent } from '../erro/erro.component';

/** Rótulo, campo, dica e erro, ligados entre si para o leitor de tela. O campo é um vkEntrada. */
@Component({
  selector: 'vk-campo',
  imports: [ErroComponent],
  template: `
    <label [attr.for]="nome()">
      {{ rotulo() }}
      @if (opcional()) {
        <span class="opcional">(opcional)</span>
      }
    </label>
    <div class="linha"><ng-content /></div>
    @if (dica()) {
      <span class="dica" [id]="nome() + '-dica'">{{ dica() }}</span>
    }
    @if (erro()) {
      <vk-erro [id]="nome() + '-erro'">{{ erro() }}</vk-erro>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    label {
      font-size: 0.9375rem;
      font-weight: 500;
    }

    .linha {
      align-items: center;
      display: flex;
      gap: 0.625rem;
    }

    .opcional {
      color: var(--vk-neutro);
      font-weight: 400;
    }

    .dica {
      color: var(--vk-neutro);
      font-size: 0.875rem;
    }
  `,
})
export class CampoComponent {
  /** Também é o id do campo. */
  readonly nome = input.required<string>();
  readonly rotulo = input.required<string>();
  readonly opcional = input(false);
  readonly dica = input('');
  readonly erro = input<string | null>(null);

  readonly descricao = computed(
    () =>
      [this.dica() && `${this.nome()}-dica`, this.erro() && `${this.nome()}-erro`]
        .filter(Boolean)
        .join(' ') || null,
  );
}
