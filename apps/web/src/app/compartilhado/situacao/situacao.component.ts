import { Component, computed, input } from '@angular/core';

export type Tom = 'sucesso' | 'atencao' | 'perigo' | 'neutro';

/** Selo de situação, com as cores fixas da D-70: confirmado, prazo ou espera, cancelada ou falta. */
@Component({
  selector: 'vk-situacao',
  host: { '[style.background-color]': 'cor()' },
  template: `<ng-content />`,
  styles: `
    :host {
      border-radius: 999px;
      color: #fff;
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1;
      padding: 0.3125rem 0.625rem;
    }
  `,
})
export class SituacaoComponent {
  readonly tom = input.required<Tom>();
  protected readonly cor = computed(() => `var(--vk-${this.tom()})`);
}
