import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('rotas', () => {
  it('o app abre na aba Jogos (RN-102)', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const app = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('');
    await app.whenStable();

    expect(router.url).toBe('/jogos');
    expect(app.nativeElement.querySelector('h1').textContent).toBe('Jogos');
  });
});
