import type { Painel } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';
import { textoDe } from '../../testes/texto-de';

const PAINEL: Painel = {
  cadastros: { total: 42, novos: { semana: 6, anterior: 4 } },
  ativos: { semana: 18, mes: 30 },
  jogosAgora: { abertos: 3, confirmados: 1, aguardando: 0 },
  jogosCriados: { semana: 5, anterior: 6 },
  organizadores: { total: 10, recorrentes: 4 },
  pedidos: { feitos: { semana: 12, anterior: 12 }, aprovados: { semana: 9, anterior: 6 } },
};

describe('Painel do root', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
  });

  async function abrirComo(root: boolean): Promise<TelaAberta> {
    const tela = await abrir('/painel');
    tela.chamada('/eu').flush(pessoaDeTeste({ root }));
    await tela.pronta();
    return tela;
  }

  const linhas = (tela: TelaAberta) =>
    Object.fromEntries(
      [...tela.elemento.querySelectorAll('dl > div')].map((linha) => [
        textoDe(linha.querySelector('dt')!),
        textoDe(linha.querySelector('dd')!),
      ]),
    );

  it('o root vê os números (RN-119 e D-120)', async () => {
    const tela = await abrirComo(true);
    tela.chamada('/painel').flush(PAINEL);
    await tela.pronta();

    expect(tela.elemento.querySelector('h1')?.textContent).toBe('Painel');
    expect(linhas(tela)).toEqual({
      Cadastros: '42 · +6 na semana ↑ 2',
      Ativos: '18 na semana · 30 no mês Quem entrou logado.',
      'Jogos agora': '3 abertos · 1 confirmado · 0 aguardando',
      'Jogos criados': '5 na semana ↓ 1',
      Organizadores: '4 de 10 criaram mais de uma',
      Pedidos: '12 feitos igual · 9 aprovados ↑ 3',
    });
    expect(tela.elemento.textContent).toContain(
      'Semana: os últimos 7 dias. As setas comparam com os 7 dias anteriores.',
    );
  });

  it('com um só, os textos ficam no singular', async () => {
    const tela = await abrirComo(true);
    tela.chamada('/painel').flush({
      ...PAINEL,
      jogosAgora: { abertos: 1, confirmados: 1, aguardando: 1 },
      organizadores: { total: 1, recorrentes: 1 },
      pedidos: { feitos: { semana: 1, anterior: 0 }, aprovados: { semana: 1, anterior: 1 } },
    } satisfies Painel);
    await tela.pronta();

    expect(linhas(tela)).toMatchObject({
      'Jogos agora': '1 aberto · 1 confirmado · 1 aguardando',
      Organizadores: '1 de 1 criou mais de uma',
      Pedidos: '1 feito ↑ 1 · 1 aprovado igual',
    });
  });

  it('quem não é root volta para o Perfil e a API nem é chamada (RN-119)', async () => {
    const tela = await abrirComo(false);

    expect(tela.router.url).toBe('/perfil');
    tela.semChamada('/painel');
  });

  it('sem conexão ao conferir quem é, vai para o Perfil', async () => {
    const tela = await abrir('/painel');
    tela.chamada('/eu').error(new ProgressEvent('error'));
    await tela.pronta();

    expect(tela.router.url).toBe('/perfil');
    tela.semChamada('/painel');
  });

  it('sem conexão no painel, avisa e deixa tentar de novo', async () => {
    const tela = await abrirComo(true);
    tela.chamada('/painel').error(new ProgressEvent('error'));
    await tela.pronta();
    expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');

    tela.botao('Tentar de novo').click();
    tela.chamada('/painel').flush(PAINEL);
    await tela.pronta();

    expect(linhas(tela)).toMatchObject({ Cadastros: '42 · +6 na semana ↑ 2' });
  });
});
