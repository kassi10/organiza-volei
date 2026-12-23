import { TestBed } from '@angular/core/testing';
import type { NotificacaoDaApi } from '@voleka/contratos';
import { SessaoService } from '../../nucleo/sessao/sessao.service';
import { abrir } from '../../testes/abrir';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';
import { textoDe } from '../../testes/texto-de';

const ACEITOU: NotificacaoDaApi = {
  id: 'uma',
  titulo: 'Bia Lima aceitou o convite',
  jogo: 'Vôlei de quadra, qui 24/12 às 20h',
  rota: '/p/abcde23456',
  criadaEm: '2026-12-19T12:00:00.000Z',
  nova: true,
};

describe('O sino (RN-133)', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
  });

  const abrirLogada = async (rota: string) => {
    const tela = await abrir(rota);
    void TestBed.inject(SessaoService).iniciar();
    tela.chamada('/eu').flush(pessoaDeTeste());
    await tela.pronta();
    return tela;
  };
  const sino = (elemento: HTMLElement) => elemento.querySelector('header vk-sino a')!;

  it.each([
    [0, 'Notificações', ''],
    [1, 'Notificações, 1 nova', '1'],
    [12, 'Notificações, 12 novas', '9+'],
  ])('com %i novas, diz "%s"', async (quantas, rotulo, numero) => {
    const tela = await abrirLogada('/jogos');
    tela.chamada('/notificacoes/novas').flush({ quantas });
    await tela.pronta();
    expect(sino(tela.elemento).getAttribute('aria-label')).toBe(rotulo);
    expect(textoDe(sino(tela.elemento))).toBe(numero);
    expect(sino(tela.elemento).getAttribute('href')).toBe('/notificacoes');
  });

  it('sem login, não há sino', async () => {
    localStorage.clear();
    const tela = await abrir('/jogos');
    expect(tela.elemento.querySelector('vk-sino')).toBeNull();
    tela.semChamada('/notificacoes/novas');
  });

  it('abrir a lista mostra as novas, zera o número e marca como lidas', async () => {
    const tela = await abrirLogada('/notificacoes');
    tela.chamada('/notificacoes/novas').flush({ quantas: 1 });
    tela.chamada('/notificacoes').flush([ACEITOU, { ...ACEITOU, id: 'outra', nova: false }]);
    await tela.pronta();

    expect(tela.elemento.querySelectorAll('main li')).toHaveLength(2);
    const [nova] = tela.elemento.querySelectorAll('main .nova');
    expect(textoDe(nova)).toContain('Bia Lima aceitou o convite Nova');
    expect(nova.getAttribute('href')).toBe('/p/abcde23456');
    expect(tela.chamada('/notificacoes/lidas').request.body).toEqual({ ate: ACEITOU.criadaEm });
    expect(sino(tela.elemento).getAttribute('aria-label')).toBe('Notificações');
  });

  it('vazia, explica o que aparece ali, e não marca nada', async () => {
    const tela = await abrirLogada('/notificacoes');
    tela.chamada('/notificacoes').flush([]);
    await tela.pronta();
    expect(textoDe(tela.elemento.querySelector('main')!)).toContain('Nada por aqui ainda');
    tela.semChamada('/notificacoes/lidas');
  });

  it('sem conexão, deixa tentar de novo', async () => {
    const tela = await abrirLogada('/notificacoes');
    tela.chamada('/notificacoes').error(new ProgressEvent('error'));
    await tela.pronta();
    tela.botao('Tentar de novo').click();
    await tela.pronta();
    tela.chamada('/notificacoes');
  });
});
