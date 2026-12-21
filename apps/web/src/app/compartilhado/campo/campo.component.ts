import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input } from '@angular/core';
import { ErroComponent } from '../erro/erro.component';

/** Rótulo, campo, dica e erro, ligados entre si para o leitor de tela. O campo é um vkEntrada. */
@Component({
  selector: 'vk-campo',
  imports: [ErroComponent, NgTemplateOutlet],
  template: `
    @if (grupo()) {
      <span class="rotulo" [id]="nome() + '-rotulo'"
        ><ng-container [ngTemplateOutlet]="texto"
      /></span>
    } @else {
      <label class="rotulo" [attr.for]="nome()"><ng-container [ngTemplateOutlet]="texto" /></label>
    }
    <ng-template #texto>
      {{ rotulo() }}
      @if (opcional()) {
        <span class="opcional">(opcional)</span>
      }
    </ng-template>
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

    .rotulo {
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
  readonly opcional = input(false, { transform: booleanAttribute });
  /** O conteúdo não é um campo só: é um grupo, que usa o id `nome-rotulo` como rótulo. */
  readonly grupo = input(false, { transform: booleanAttribute });
  readonly dica = input('');
  readonly erro = input<string | null>(null);

  readonly descricao = computed(
    () =>
      [this.dica() && `${this.nome()}-dica`, this.erro() && `${this.nome()}-erro`]
        .filter(Boolean)
        .join(' ') || null,
  );
}
