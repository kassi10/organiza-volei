import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EntradaDirective } from './entrada.directive';

@Component({
  imports: [EntradaDirective],
  template: `<input
    #data
    vkEntrada
    nome="data"
    type="date"
    [value]="valor()"
    (input)="valor.set(data.value)"
  />`,
})
class TelaDeTeste {
  readonly valor = signal('2026-12-24');
}

describe('EntradaDirective', () => {
  async function abrir() {
    const tela = TestBed.createComponent(TelaDeTeste);
    await tela.whenStable();
    return { tela, campo: tela.nativeElement.querySelector('input') as HTMLInputElement };
  }

  /** Com a data pela metade, o navegador informa valor vazio e badInput. Escrever nele apaga tudo. */
  function deixarPelaMetade(campo: HTMLInputElement) {
    const escrever = vi.fn();
    Object.defineProperty(campo, 'value', { get: () => '', set: escrever, configurable: true });
    Object.defineProperty(campo, 'validity', { value: { badInput: true }, configurable: true });
    campo.dispatchEvent(new Event('input'));
    return escrever;
  }

  it('mostra o valor e acompanha as mudanças', async () => {
    const { tela, campo } = await abrir();
    expect(campo.value).toBe('2026-12-24');

    tela.componentInstance.valor.set('2026-12-31');
    await tela.whenStable();
    expect(campo.value).toBe('2026-12-31');

    tela.componentInstance.valor.set('');
    await tela.whenStable();
    expect(campo.value).toBe('');
  });

  it('não apaga a data que a pessoa está digitando', async () => {
    const { tela, campo } = await abrir();

    const escrever = deixarPelaMetade(campo);
    await tela.whenStable();

    expect(tela.componentInstance.valor()).toBe('');
    expect(escrever).not.toHaveBeenCalled();
  });

  it('um valor novo entra mesmo com a data pela metade', async () => {
    const { tela, campo } = await abrir();
    const escrever = deixarPelaMetade(campo);
    await tela.whenStable();

    tela.componentInstance.valor.set('2026-12-31');
    await tela.whenStable();

    expect(escrever).toHaveBeenCalledWith('2026-12-31');
  });
});
