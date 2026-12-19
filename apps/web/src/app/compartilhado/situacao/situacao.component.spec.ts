import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SituacaoComponent, type Tom } from './situacao.component';

@Component({
  selector: 'vk-tela-de-teste',
  imports: [SituacaoComponent],
  template: `<vk-situacao [tom]="tom()">Confirmado</vk-situacao>`,
})
class TelaDeTesteComponent {
  readonly tom = signal<Tom>('neutro');
}

describe('SituacaoComponent', () => {
  it('usa a cor de cada tom', async () => {
    const tela = TestBed.createComponent(TelaDeTesteComponent);
    const pares: [Tom, string][] = [
      ['sucesso', 'var(--vk-sucesso)'],
      ['atencao', 'var(--vk-atencao)'],
      ['perigo', 'var(--vk-perigo)'],
      ['neutro', 'var(--vk-neutro)'],
    ];

    for (const [tom, cor] of pares) {
      tela.componentInstance.tom.set(tom);
      await tela.whenStable();

      const selo: HTMLElement = tela.nativeElement.querySelector('vk-situacao');
      expect(selo.style.backgroundColor).toBe(cor);
      expect(selo.textContent?.trim()).toBe('Confirmado');
    }
  });
});
