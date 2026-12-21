import { computed, Directive, effect, ElementRef, inject, input } from '@angular/core';
import { CampoComponent } from './campo.component';

/** Campo de texto ou lista. Dentro de um vk-campo, pega dele o id, a dica e o erro. */
@Directive({
  selector: 'input[vkEntrada], textarea[vkEntrada], select[vkEntrada]',
  host: {
    class: 'entrada',
    '[attr.id]': 'id()',
    '[attr.aria-describedby]': 'descricao()',
    '[attr.aria-invalid]': 'comErro() || null',
  },
})
export class EntradaDirective {
  private readonly campo = inject(CampoComponent, { optional: true });
  private readonly elemento: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =
    inject(ElementRef).nativeElement;

  /** Para os campos fora de um vk-campo, como os da data de nascimento. */
  readonly nome = input<string>();
  readonly invalida = input(false);
  /**
   * Com a data ou a hora pela metade, o navegador informa valor vazio. Escrever esse vazio de volta
   * apagaria o que a pessoa já digitou.
   */
  readonly value = input<string | number>();

  protected readonly id = computed(() => this.nome() ?? this.campo?.nome());
  protected readonly descricao = computed(() => this.campo?.descricao() ?? null);
  protected readonly comErro = computed(() => this.invalida() || Boolean(this.campo?.erro()));

  constructor() {
    effect(() => {
      const valor = this.value();
      if (valor !== undefined && !(valor === '' && this.elemento.validity.badInput)) {
        this.elemento.value = String(valor);
      }
    });
  }
}
