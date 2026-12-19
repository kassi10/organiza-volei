import { computed, Directive, inject, input } from '@angular/core';
import { CampoComponent } from './campo.component';

/** Campo de texto. Dentro de um vk-campo, pega dele o id, a dica e o erro. */
@Directive({
  selector: 'input[vkEntrada], textarea[vkEntrada]',
  host: {
    class: 'entrada',
    '[attr.id]': 'id()',
    '[attr.aria-describedby]': 'descricao()',
    '[attr.aria-invalid]': 'comErro() || null',
  },
})
export class EntradaDirective {
  private readonly campo = inject(CampoComponent, { optional: true });

  /** Para os campos fora de um vk-campo, como os da data de nascimento. */
  readonly nome = input<string>();
  readonly invalida = input(false);

  protected readonly id = computed(() => this.nome() ?? this.campo?.nome());
  protected readonly descricao = computed(() => this.campo?.descricao() ?? null);
  protected readonly comErro = computed(() => this.invalida() || Boolean(this.campo?.erro()));
}
