import { abrir } from '../../testes/abrir';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';
import { TestBed } from '@angular/core/testing';
import { SessaoService } from './sessao.service';

describe('Quem está logado, no cabeçalho', () => {
  beforeEach(() => localStorage.clear());

  const quem = (elemento: HTMLElement) =>
    elemento.querySelector('header vk-quem-sou')?.textContent?.replace(/\s+/g, ' ').trim();

  it('mostra o primeiro nome, com link para o perfil, quando a API responde', async () => {
    localStorage.setItem('vk.token', '"token"');
    const tela = await abrir('/jogos');
    expect(quem(tela.elemento)).toBe('');

    void TestBed.inject(SessaoService).iniciar();
    tela.chamada('/eu').flush(pessoaDeTeste());
    await tela.pronta();
    const link = tela.elemento.querySelector<HTMLAnchorElement>(
      'header vk-quem-sou a[href="/perfil"]',
    )!;
    expect(link.getAttribute('href')).toBe('/perfil');
    expect(link.getAttribute('aria-label')).toBe('Seu perfil: Ana Souza');
    expect(link.querySelector('.nome')!.textContent).toBe('Ana');
  });

  it('sem login, leva para entrar', async () => {
    const tela = await abrir('/jogos');
    expect(tela.link('Entrar').getAttribute('href')).toBe('/entrar');
  });

  it('não aparece na tela de login', async () => {
    const tela = await abrir('/entrar');
    expect(quem(tela.elemento)).toBeUndefined();
  });
});
