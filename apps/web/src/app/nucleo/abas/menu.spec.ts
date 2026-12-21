import { abrir } from '../../testes/abrir';
import { partidaDeTeste } from '../../testes/partida-de-teste';

const { codigo } = partidaDeTeste();
const ABAS = ['Jogos', 'Minhas partidas', 'Perfil'];

function abasDe(elemento: HTMLElement): string[] {
  return [...elemento.querySelectorAll('nav[aria-label=Principal] a')].map(
    (aba) => aba.textContent?.trim() ?? '',
  );
}

describe('Menu de baixo', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    '/partidas/nova',
    `/p/${codigo}`,
    `/p/${codigo}/pedir`,
    `/p/${codigo}/pedidos`,
    `/p/${codigo}/fixos`,
    `/p/${codigo}/organizadores`,
  ])('fica à vista também fora das abas: %s', async (rota) => {
    localStorage.setItem('vk.token', '"token"');

    const tela = await abrir(rota);

    expect(abasDe(tela.elemento)).toEqual(ABAS);
  });

  it('fica à vista na partida aberta pelo link, mesmo sem login', async () => {
    const tela = await abrir(`/p/${codigo}`);

    expect(abasDe(tela.elemento)).toEqual(ABAS);
  });

  it.each(['/entrar', '/termos', '/privacidade'])(
    'não aparece no login nem nos textos legais: %s',
    async (rota) => {
      const tela = await abrir(rota);

      expect(abasDe(tela.elemento)).toEqual([]);
    },
  );
});
