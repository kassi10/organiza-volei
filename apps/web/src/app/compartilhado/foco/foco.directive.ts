import {
  afterNextRender,
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/**
 * Leva o foco para o título quando o conteúdo troca sem trocar de página. Sem isto, o leitor de
 * tela não percebe a troca, e a rolagem fica onde estava o botão.
 */
@Directive({
  selector: '[vkFoco]',
  host: { tabindex: '-1', '[style.outline]': '"none"' },
})
export class FocoDirective {
  readonly vkFoco = input(true, { transform: booleanAttribute });

  constructor() {
    const { nativeElement } = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => {
      if (this.vkFoco()) {
        nativeElement.focus();
      }
    });
  }
}
