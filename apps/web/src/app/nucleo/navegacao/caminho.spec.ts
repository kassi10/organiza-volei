import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { CaminhoService } from './caminho.service';

@Component({ template: '' })
class TelaVazia {}

describe('CaminhoService', () => {
  let router: Router;
  let location: Location;

  /** Como no app: o serviço nasce antes da primeira navegação. */
  async function abrirApp(rota: string, estado?: object): Promise<CaminhoService> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'antiga', redirectTo: 'a' },
          { path: 'fechada', canActivate: [() => router.parseUrl('/a')], component: TelaVazia },
          { path: '**', component: TelaVazia },
        ]),
      ],
    });
    location = TestBed.inject(Location);
    location.replaceState(rota, '', estado);
    router = TestBed.inject(Router);
    const caminho = TestBed.inject(CaminhoService);
    router.initialNavigation();
    await esperar();
    return caminho;
  }

  const esperar = () => new Promise((seguir) => setTimeout(seguir));
  const voltar = async (passos = 1) => {
    location.historyGo(-passos);
    await esperar();
  };

  it('a primeira tela do app não tem anterior, nem depois de ir e voltar', async () => {
    const caminho = await abrirApp('/a');
    expect(caminho.temAnterior()).toBe(false);

    await router.navigateByUrl('/b');
    expect(caminho.temAnterior()).toBe(true);
    await router.navigateByUrl('/c');
    await voltar();
    expect(caminho.temAnterior()).toBe(true);
    await voltar();
    expect(location.path()).toBe('/a');
    expect(caminho.temAnterior()).toBe(false);
  });

  it('voltar dois passos de uma vez também conta', async () => {
    const caminho = await abrirApp('/a');
    await router.navigateByUrl('/b');
    await router.navigateByUrl('/c');
    await voltar(2);
    expect(caminho.temAnterior()).toBe(false);
  });

  it('trocar a tela por outra não cria uma anterior', async () => {
    const caminho = await abrirApp('/a');
    await router.navigateByUrl('/b', { replaceUrl: true });
    expect(caminho.temAnterior()).toBe(false);
    await router.navigateByUrl('/b', { onSameUrlNavigation: 'reload' });
    expect(caminho.temAnterior()).toBe(false);
  });

  it('recarregar a página não perde o lugar', async () => {
    const caminho = await abrirApp('/c', { lugar: 1 });
    expect(caminho.temAnterior()).toBe(true);
    await router.navigateByUrl('/d');
    await voltar();
    expect(caminho.temAnterior()).toBe(true);
    expect(location.getState()).toMatchObject({ lugar: 1 });
  });

  it('voltar a uma tela que leva a outra mantém o lugar', async () => {
    const caminho = await abrirApp('/fechada');
    expect(location.path()).toBe('/a');
    await router.navigateByUrl('/b');
    location.replaceState('/b', '', location.getState());
    await voltar();
    expect(caminho.temAnterior()).toBe(false);
  });

  it('não apaga o que a tela guardou no histórico', async () => {
    await abrirApp('/a');
    await router.navigateByUrl('/b', { state: { passosAtras: 2 } });
    expect(location.getState()).toMatchObject({ passosAtras: 2, lugar: 1 });
  });
});
