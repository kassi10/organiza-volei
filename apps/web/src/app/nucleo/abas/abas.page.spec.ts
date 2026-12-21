import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

describe('AbasPage', () => {
  async function abrir(endereco: string): Promise<HTMLAnchorElement[]> {
    localStorage.setItem('vk.token', '"token"');
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClientTesting()],
    });
    const tela = await RouterTestingHarness.create(endereco);
    await tela.fixture.whenStable();
    return [...tela.fixture.nativeElement.querySelectorAll('nav a')];
  }

  it('mostra as três abas na ordem', async () => {
    const abas = await abrir('/jogos');

    expect(abas.map((aba) => aba.textContent?.trim())).toEqual([
      'Jogos',
      'Minhas partidas',
      'Perfil',
    ]);
    expect(abas.map((aba) => aba.getAttribute('href'))).toEqual([
      '/jogos',
      '/minhas-partidas',
      '/perfil',
    ]);
  });

  it('marca só a aba aberta como atual', async () => {
    const abas = await abrir('/minhas-partidas');

    expect(abas.map((aba) => aba.getAttribute('aria-current'))).toEqual([null, 'page', null]);
  });
});
