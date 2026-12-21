import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

describe('Jogos', () => {
  beforeEach(() => localStorage.clear());

  const cartoes = (tela: TelaAberta) =>
    [...tela.elemento.querySelectorAll<HTMLAnchorElement>('vk-cartao-da-partida a')].map((cartao) =>
      cartao.getAttribute('href'),
    );
  const marcados = (tela: TelaAberta) =>
    [...tela.elemento.querySelectorAll('.marcados button')].map(textoDe);
  const responder = async (tela: TelaAberta, rota: string, ...codigos: string[]) => {
    tela.chamada(rota).flush(codigos.map((codigo) => partidaDeTeste({ codigo })));
    await tela.pronta();
  };

  async function abrirFiltros(): Promise<TelaAberta> {
    const tela = await abrir('/jogos');
    await responder(tela, '/partidas', 'abcde23456');
    tela.botao('Filtros').click();
    await tela.pronta();
    return tela;
  }

  it('sem login, mostra os jogos na ordem da API (RN-02)', async () => {
    const tela = await abrir('/jogos');
    expect(textoDe(tela.elemento)).toContain('Carregando');

    tela
      .chamada('/partidas')
      .flush([
        partidaDeTeste(),
        partidaDeTeste({ codigo: 'lotada2345', vagasRestantes: 0, faltamParaOMinimo: 0 }),
      ]);
    await tela.pronta();

    expect(cartoes(tela)).toEqual(['/p/abcde23456', '/p/lotada2345']);
    expect(textoDe(tela.elemento)).toContain('2 jogos');
    const textos = [...tela.elemento.querySelectorAll('vk-cartao-da-partida')].map(textoDe);
    expect(textos[0]).toContain('Vôlei de quadra, 6x6, posições definidas');
    expect(textos[1]).toContain('Lotada');
  });

  it('escolher um filtro muda o endereço e a busca, e tocar de novo tira', async () => {
    const tela = await abrirFiltros();

    await tela.escolher('modalidade', 'Areia');
    expect(tela.router.url).toBe('/jogos?modalidade=areia');
    await responder(tela, '/partidas?modalidade=areia', 'areia23456');
    expect(cartoes(tela)).toEqual(['/p/areia23456']);
    expect(tela.botao('Filtros (1)').getAttribute('aria-expanded')).toBe('true');

    await tela.escolher('modalidade', 'Areia');
    expect(tela.router.url).toBe('/jogos');
    await responder(tela, '/partidas', 'abcde23456');
    expect(tela.botao('Filtros')).toBeDefined();
  });

  it('os filtros se somam, e o × tira um só', async () => {
    const tela = await abrir('/jogos?modalidade=quadra&nivel=avancado&dia=hoje&periodo=noite');
    await responder(tela, '/partidas?modalidade=quadra&nivel=avancado&dia=hoje&periodo=noite');
    expect(marcados(tela)).toEqual(['Quadra', 'Avançado', 'Hoje', 'Noite']);

    tela.elemento.querySelector<HTMLElement>('[aria-label="Tirar o filtro Avançado"]')!.click();
    await tela.pronta();

    expect(tela.router.url).toBe('/jogos?modalidade=quadra&dia=hoje&periodo=noite');
    tela.chamada('/partidas?modalidade=quadra&dia=hoje&periodo=noite');
  });

  it('uma data escolhida só filtra depois de preenchida', async () => {
    const tela = await abrirFiltros();

    await tela.escolher('dia', 'Escolher data');
    expect(tela.router.url).toBe('/jogos');
    await tela.digitar('data', '0002-12-24');
    expect(tela.router.url).toBe('/jogos');

    await tela.digitar('data', '2026-12-24');
    expect(tela.router.url).toBe('/jogos?dia=2026-12-24');
    tela.chamada('/partidas?dia=2026-12-24');
    tela.botao('Ver jogos').click();
    await tela.pronta();
    expect(marcados(tela)).toEqual(['qui, 24/12']);

    tela.botao('Filtros (1)').click();
    await tela.pronta();
    expect(tela.campo('data').value).toBe('2026-12-24');

    await tela.escolher('dia', 'Amanhã');
    expect(tela.campo('data')).toBeNull();
    expect(tela.router.url).toBe('/jogos?dia=amanha');
  });

  it('mudar a data pelo teclado só troca o filtro quando ela fica completa', async () => {
    const tela = await abrir('/jogos?dia=2026-12-24');
    tela.botao('Filtros (1)').click();
    await tela.pronta();

    await tela.digitar('data', '0002-12-24');
    expect(tela.router.url).toBe('/jogos?dia=2026-12-24');
    expect(tela.campo('data').value).toBe('0002-12-24');

    // Com o dia apagado, o navegador informa valor vazio e badInput.
    const validade = vi
      .spyOn(tela.campo('data'), 'validity', 'get')
      .mockReturnValue({ badInput: true } as ValidityState);
    await tela.digitar('data', '');
    expect(tela.router.url).toBe('/jogos?dia=2026-12-24');

    validade.mockRestore();
    await tela.digitar('data', '');
    expect(tela.router.url).toBe('/jogos');
    expect(tela.campo('data')).not.toBeNull();
  });

  it('tirar a data desmarca Escolher data', async () => {
    const tela = await abrir('/jogos');
    tela.botao('Filtros').click();
    await tela.pronta();
    await tela.escolher('dia', 'Escolher data');
    await tela.digitar('data', '2026-12-24');
    await responder(tela, '/partidas?dia=2026-12-24');

    tela.botao('Limpar filtros').click();
    await tela.pronta();
    expect(tela.opcoes('dia', '[aria-pressed=true]')).toEqual([]);

    await tela.escolher('dia', 'Escolher data');
    await tela.digitar('data', '2026-12-24');
    tela.botao('Ver jogos').click();
    await tela.pronta();
    tela.elemento.querySelector<HTMLElement>('[aria-label="Tirar o filtro qui, 24/12"]')!.click();
    await tela.pronta();
    tela.botao('Filtros').click();
    await tela.pronta();
    expect(tela.opcoes('dia', '[aria-pressed=true]')).toEqual([]);
  });

  it('tirar ou limpar os filtros leva o foco ao botão Filtros', async () => {
    const tela = await abrir('/jogos?modalidade=areia&dia=hoje');
    await responder(tela, '/partidas?modalidade=areia&dia=hoje');

    tela.elemento.querySelector<HTMLElement>('[aria-label="Tirar o filtro Areia"]')!.click();
    await tela.pronta();
    expect(document.activeElement).toBe(tela.botao('Filtros (1)'));

    await responder(tela, '/partidas?dia=hoje');
    tela.botao('Limpar filtros').click();
    await tela.pronta();
    expect(document.activeElement).toBe(tela.botao('Filtros'));
  });

  it('Ver jogos fecha os filtros e devolve o foco ao botão', async () => {
    const tela = await abrirFiltros();

    tela.botao('Ver jogos').click();
    await tela.pronta();

    expect(tela.campo('modalidade')).toBeNull();
    expect(document.activeElement).toBe(tela.botao('Filtros'));
  });

  it('abrir uma partida e voltar mantém os filtros (D-98)', async () => {
    const tela = await abrir('/jogos?modalidade=areia');
    await responder(tela, '/partidas?modalidade=areia', 'areia23456');
    await tela.router.navigateByUrl('/p/areia23456');
    await tela.pronta();

    TestBed.inject(Location).back();
    await tela.pronta();

    expect(tela.router.url).toBe('/jogos?modalidade=areia');
    expect(marcados(tela)).toEqual(['Areia']);
    // A lista de antes já aparece, para a tela voltar ao mesmo ponto, e depois se atualiza.
    expect(cartoes(tela)).toEqual(['/p/areia23456']);
    await responder(tela, '/partidas?modalidade=areia', 'areia23456', 'nova2345678');
    expect(cartoes(tela)).toEqual(['/p/areia23456', '/p/nova2345678']);
  });

  it('um valor estranho no endereço é ignorado', async () => {
    const tela = await abrir(
      '/jogos?modalidade=constructor&nivel=livre&dia=2026-02-30&periodo=noite&periodo=tarde&categoria=misto&x=1',
    );

    await responder(tela, '/partidas?categoria=misto', 'abcde23456');
    expect(marcados(tela)).toEqual(['Misto']);
  });

  it('a resposta atrasada do filtro anterior não aparece por cima da nova', async () => {
    const tela = await abrirFiltros();
    await tela.escolher('modalidade', 'Areia');
    const atrasada = tela.chamada('/partidas?modalidade=areia');
    await tela.escolher('modalidade', 'Futevôlei');
    await responder(tela, '/partidas?modalidade=futevolei', 'futevolei2');

    atrasada.flush([partidaDeTeste({ codigo: 'areia23456' })]);
    await tela.pronta();

    expect(cartoes(tela)).toEqual(['/p/futevolei2']);

    // Nem é a que aparece ao voltar de uma partida.
    await tela.router.navigateByUrl('/p/futevolei2');
    await tela.pronta();
    TestBed.inject(Location).back();
    await tela.pronta();
    expect(cartoes(tela)).toEqual(['/p/futevolei2']);
  });

  it('sem resultado, deixa limpar os filtros e convida a criar', async () => {
    const tela = await abrir('/jogos?modalidade=areia&dia=hoje');
    await responder(tela, '/partidas?modalidade=areia&dia=hoje');
    expect(textoDe(tela.elemento)).toContain('Nenhum jogo com vaga para esses filtros');
    expect(textoDe(tela.elemento)).toContain('Organiza um jogo?');

    tela.botao('Limpar filtros').click();
    await tela.pronta();

    expect(tela.router.url).toBe('/jogos');
    await responder(tela, '/partidas');
    expect(textoDe(tela.elemento)).toContain('Ainda não há jogos marcados.');
    expect(tela.botao('Limpar filtros')).toBeUndefined();
  });

  it('sem conexão, não mostra a lista do filtro anterior, e deixa tentar de novo', async () => {
    const tela = await abrirFiltros();
    await tela.escolher('modalidade', 'Areia');
    tela.chamada('/partidas?modalidade=areia').error(new ProgressEvent('error'));
    await tela.pronta();
    expect(textoDe(tela.elemento)).toContain('Sem conexão. Tente de novo.');
    expect(cartoes(tela)).toEqual([]);

    tela.botao('Tentar de novo').click();
    await responder(tela, '/partidas?modalidade=areia', 'areia23456');
    expect(cartoes(tela)).toEqual(['/p/areia23456']);
  });
});
