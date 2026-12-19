import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { PartidaDaApi } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const ROTA = '/p/abcde23456';
const SEM_LOGIN: Partial<PartidaDaApi> = {
  souAdmin: false,
  souConfirmado: false,
  organizador: null,
  confirmados: null,
  orientacoes: null,
};
const QUEM_SO_OLHA: Partial<PartidaDaApi> = {
  souAdmin: false,
  souConfirmado: false,
  orientacoes: null,
};

describe('Página da partida', () => {
  let copiar: ReturnType<typeof vi.fn<(texto: string) => Promise<void>>>;

  beforeEach(() => {
    localStorage.clear();
    copiar = vi.fn<(texto: string) => Promise<void>>().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: copiar },
      configurable: true,
    });
  });

  afterEach(() => Reflect.deleteProperty(navigator, 'clipboard'));

  const texto = (tela: TelaAberta) => textoDe(tela.elemento);

  async function abrirPartida(
    mudancas: Partial<PartidaDaApi> = {},
    logada = true,
  ): Promise<TelaAberta> {
    if (logada) {
      localStorage.setItem('vk.token', '"token"');
    }
    const tela = await abrir(ROTA);
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(mudancas));
    await tela.pronta();
    return tela;
  }

  it('mostra tudo do jogo, com o horário de Chapecó em qualquer fuso', async () => {
    const tela = await abrirPartida({ outrasRegras: '3 sets de 25' });

    expect(tela.elemento.querySelector('h1')!.textContent).toContain('Vôlei de quadra, 6x6');
    for (const parte of [
      'Aberta',
      'Misto, intermediário a avançado',
      '11 vagas',
      'faltam 9 para o mínimo',
      'qui, 24/12, 20h às 22h',
      'Arena Exemplo',
      'Rua Exemplo, 123',
      'R$ 20 por pessoa',
      'Posições definidas. Bloqueio não conta toque. Sem líbero.',
      '3 sets de 25',
    ]) {
      expect(texto(tela)).toContain(parte);
    }
  });

  it('sem login, só a quantidade de confirmados, e Entre volta para cá (RN-06)', async () => {
    const tela = await abrirPartida(SEM_LOGIN, false);

    expect(texto(tela)).toContain('1 pessoa confirmada');
    expect(texto(tela)).not.toContain('Ana Souza');
    expect(texto(tela)).not.toContain('Orientações');
    expect(texto(tela)).not.toContain('Compartilhar no grupo');

    tela.botao('Entre para ver os nomes').click();
    await tela.pronta();
    expect(tela.router.url).toBe('/entrar');
    expect(localStorage.getItem('vk.acao')).toContain(ROTA);
  });

  it('se a sessão venceu com o app aberto, Entre abre o login mesmo assim', async () => {
    const tela = await abrirPartida(SEM_LOGIN);

    tela.botao('Entre para ver os nomes').click();
    await tela.pronta();

    expect(tela.router.url).toBe('/entrar');
  });

  it('Entre não derruba o login feito em outra aba', async () => {
    const tela = await abrirPartida(SEM_LOGIN, false);
    localStorage.setItem('vk.token', '"token-da-outra-aba"');

    tela.botao('Entre para ver os nomes').click();
    await tela.pronta();

    expect(localStorage.getItem('vk.token')).toBe('"token-da-outra-aba"');
  });

  it('logado vê quem organiza, os nomes e as posições, sem as orientações (RN-111)', async () => {
    const tela = await abrirPartida({
      ...QUEM_SO_OLHA,
      confirmados: [
        { nome: 'Ana Souza', posicoes: ['ponteiro', 'oposto'] },
        { nome: 'Bia Lima', posicoes: ['qualquer'] },
      ],
      quantosConfirmados: 2,
    });

    expect(texto(tela)).toContain('Organizada por Ana Souza');
    const linhas = [...tela.elemento.querySelectorAll('.confirmados li')].map(textoDe);
    expect(linhas).toEqual(['Ana Souza Ponteiro, oposto', 'Bia Lima Jogo em qualquer']);
    expect(texto(tela)).not.toContain('Orientações');
    expect(texto(tela)).not.toContain('Compartilhar no grupo');
  });

  it('o confirmado vê as orientações', async () => {
    const tela = await abrirPartida({ souAdmin: false });

    expect(texto(tela)).toContain('Orientações Levar água');
  });

  it('o mapa abre pelo endereço, ou pelo nome da quadra em Chapecó (D-93)', async () => {
    const tela = await abrirPartida();
    const mapa = tela.link('Abrir no mapa');

    expect(mapa.target).toBe('_blank');
    expect(mapa.href).toBe(
      'https://www.google.com/maps/search/?api=1&query=Rua%20Exemplo%2C%20123%2C%20Chapec%C3%B3',
    );

    TestBed.resetTestingModule();
    const semEndereco = await abrirPartida({ local: { quadra: 'Arena & Cia', endereco: null } });
    expect(semEndereco.link('Abrir no mapa').href).toContain(
      'query=Arena%20%26%20Cia%2C%20Chapec%C3%B3',
    );
  });

  it('com local a definir, não há mapa (RN-57)', async () => {
    const tela = await abrirPartida({ local: null });

    expect(texto(tela)).toContain('Local a definir');
    expect(tela.link('Abrir no mapa')).toBeUndefined();
  });

  it.each<[string, Partial<PartidaDaApi>, string]>([
    ['lotada', { vagasRestantes: 0, faltamParaOMinimo: 0 }, 'Lotada'],
    ['com uma vaga', { vagasRestantes: 1, faltamParaOMinimo: 0 }, '1 vaga time fechado'],
    ['aguardando', { situacao: 'aguardando' }, 'Aguardando decisão'],
    ['confirmada', { situacao: 'confirmada' }, 'Confirmada'],
  ])('%s', async (_nome, mudancas, esperado) => {
    expect(texto(await abrirPartida(mudancas))).toContain(esperado);
  });

  it('encerrada, não mostra vagas nem o botão de compartilhar', async () => {
    const tela = await abrirPartida({ situacao: 'encerrada' });

    expect(texto(tela)).toContain('Encerrada');
    expect(texto(tela)).not.toContain('vagas');
    expect(texto(tela)).not.toContain('Compartilhar no grupo');
  });

  describe('compartilhar, só para o admin', () => {
    it('abre o WhatsApp com a mensagem pronta', async () => {
      const tela = await abrirPartida();
      const botao = tela.link('Compartilhar no grupo');
      const endereco = new URL(botao.href);

      expect(botao.target).toBe('_blank');
      expect(endereco.origin + endereco.pathname).toBe('https://wa.me/');
      expect(endereco.searchParams.get('text')).toContain(
        `Confirme pelo link: ${location.origin}${ROTA}`,
      );
      expect(texto(tela)).not.toContain('Partida criada!');
    });

    it('copia o link ou a mensagem, e avisa', async () => {
      const tela = await abrirPartida();
      const aviso = () => tela.elemento.querySelector('vk-compartilhar [role=status]')!.textContent;

      tela.botao('Copiar link').click();
      await tela.pronta();
      expect(copiar).toHaveBeenLastCalledWith(location.origin + ROTA);
      expect(aviso()).toContain('Link copiado');

      tela.botao('Copiar mensagem').click();
      await tela.pronta();
      expect(copiar).toHaveBeenLastCalledWith(expect.stringContaining('🏐 Vôlei de quadra'));
      expect(aviso()).toContain('Mensagem copiada');
    });

    it('se o navegador não deixa copiar, mostra o texto para a pessoa copiar', async () => {
      copiar.mockRejectedValue(new Error('bloqueado'));
      const tela = await abrirPartida();

      tela.botao('Copiar link').click();
      await tela.pronta();

      const campo = tela.elemento.querySelector('textarea')!;
      expect(campo.value).toBe(location.origin + ROTA);
      expect(texto(tela)).toContain('Copie o texto abaixo');
    });
  });

  it('"Partida criada!" só aparece logo depois de criar, sem buscar de novo', async () => {
    localStorage.setItem('vk.token', '"token"');
    const tela = await abrir('/jogos');
    await tela.router.navigateByUrl(ROTA, {
      state: { criada: { ...partidaDeTeste(), comOutrosDados: false } },
    });
    await tela.pronta();
    tela.semChamada('/partidas/abcde23456');
    expect(texto(tela)).toContain('Partida criada!');
    expect(texto(tela)).toContain('Arena Exemplo');

    await tela.router.navigateByUrl('/jogos');
    await tela.pronta();
    TestBed.inject(Location).back();
    await tela.pronta();
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste());
    await tela.pronta();
    expect(texto(tela)).not.toContain('Partida criada!');
  });

  it('a partida que não existe leva para Jogos', async () => {
    const tela = await abrir(ROTA);

    await tela.recusar(
      '/partidas/abcde23456',
      'PARTIDA_NAO_ENCONTRADA',
      'Não achamos essa partida. Confira o link.',
      404,
    );

    expect(texto(tela)).toContain('Não achamos essa partida. Confira o link.');
    expect(tela.link('Ver os jogos').getAttribute('href')).toBe('/jogos');
    expect(tela.botao('Tentar de novo')).toBeUndefined();
  });

  it('sem conexão, deixa tentar de novo', async () => {
    const tela = await abrir(ROTA);
    tela.chamada('/partidas/abcde23456').error(new ProgressEvent('error'));
    await tela.pronta();
    expect(texto(tela)).toContain('Sem conexão. Tente de novo.');

    tela.botao('Tentar de novo').click();
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(SEM_LOGIN));
    await tela.pronta();
    expect(texto(tela)).toContain('Arena Exemplo');
  });

  it('quem abriu pelo link do WhatsApp volta para Jogos', async () => {
    const tela = await abrirPartida(SEM_LOGIN, false);

    const voltar = tela.elemento.querySelector<HTMLAnchorElement>('a[aria-label=Voltar]')!;
    expect(voltar.getAttribute('href')).toBe('/jogos');
  });
});
