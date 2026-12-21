import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { PedidoDaApi, PedidosDaPartida, RespostaDoPedido } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const ROTA = '/p/abcde23456/pedidos';
const API = '/partidas/abcde23456/pedidos';

const pedido = (nome: string, mudancas: Partial<PedidoDaApi> = {}): PedidoDaApi => ({
  pessoa: `id-${nome.split(' ')[0].toLowerCase()}`,
  nome,
  telefone: '+5549988887777',
  pedidoEm: '2026-12-19T21:02:00.000Z',
  posicoes: ['central'],
  mensagem: null,
  jogosCumpridos: 0,
  ...mudancas,
});
const BIA = pedido('Bia Lima', { jogosCumpridos: 12 });
const CAIO = pedido('Caio Reis', { mensagem: 'Sou amigo\nda Ana', jogosCumpridos: 1 });
const DUDA = pedido('Duda Melo', { pedidoEm: '2026-12-18T15:00:00.000Z', posicoes: ['qualquer'] });

const resposta = (
  quem: PedidoDaApi,
  situacao: RespostaDoPedido['situacao'],
  mudancas: Partial<RespostaDoPedido> = {},
): RespostaDoPedido => ({
  pessoa: quem.pessoa,
  nome: quem.nome,
  situacao,
  por: 'Ana Souza',
  em: '2026-12-19T21:20:00.000Z',
  agora: true,
  ...mudancas,
});

describe('Pedidos', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T22:00:00Z') });
  });

  afterEach(() => vi.useRealTimers());

  const texto = (tela: TelaAberta) => textoDe(tela.elemento);
  const titulo = (tela: TelaAberta) => textoDe(tela.elemento.querySelector('h1')!);
  const marcas = (tela: TelaAberta) => [
    ...tela.elemento.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
  ];
  const nomes = (tela: TelaAberta) => marcas(tela).map((marca) => marca.ariaLabel);

  const dados = (
    pedidos: PedidoDaApi[],
    vagasRestantes = 3,
    respostas: RespostaDoPedido[] = [],
  ): PedidosDaPartida => ({ partida: partidaDeTeste({ vagasRestantes }), pedidos, respostas });

  async function abrirPedidos(
    pedidos = [BIA, CAIO, DUDA],
    vagasRestantes = 3,
    rota = ROTA,
  ): Promise<TelaAberta> {
    const tela = await abrir(rota);
    tela.chamada(API).flush(dados(pedidos, vagasRestantes));
    await tela.pronta();
    return tela;
  }

  async function abrirNome(tela: TelaAberta, nome: string): Promise<void> {
    [...tela.elemento.querySelectorAll('a')]
      .find((link) => textoDe(link).startsWith(nome))!
      .click();
    await tela.pronta();
  }

  it('mostra cada pedido com o que ajuda a decidir, todos marcados (RN-52 e RN-62)', async () => {
    const tela = await abrirPedidos();

    expect(titulo(tela)).toBe('Pedidos (3)');
    expect(texto(tela)).toContain('3 vagas livres');
    const linhas = [...tela.elemento.querySelectorAll('.pedidos li')].map(textoDe);
    expect(linhas).toEqual([
      'Bia Lima hoje, às 18h02 Central 12 jogos pelo app',
      'Caio Reis hoje, às 18h02 Central 1 jogo pelo app Tem mensagem',
      'Duda Melo sex, 18/12, às 12h Jogo em qualquer Ainda não jogou pelo app',
    ]);
    expect(marcas(tela).every((marca) => marca.checked)).toBe(true);
    expect(tela.botao('Aprovar selecionados (3)')).toBeDefined();
    expect(texto(tela)).not.toContain('98888-7777');
  });

  it('o botão conta os marcados, e sem nenhum fica travado', async () => {
    const tela = await abrirPedidos();
    marcas(tela)[1].click();
    await tela.pronta();
    expect(tela.botao('Aprovar selecionados (2)').disabled).toBe(false);

    marcas(tela)[0].click();
    marcas(tela)[2].click();
    await tela.pronta();
    expect(tela.botao('Aprovar selecionados (0)').disabled).toBe(true);
  });

  it.each([
    [3, 3, '3 ficam confirmados.'],
    [3, 2, '2 ficam confirmados e 1 vai para a lista de espera.'],
    [3, 1, '1 fica confirmado e 2 vão para a lista de espera.'],
    [3, 0, '3 vão para a lista de espera.'],
  ])('a confirmação de %d com %d vagas diz: %s', async (_quantos, vagas, esperado) => {
    const tela = await abrirPedidos([BIA, CAIO, DUDA], vagas);
    tela.botao(vagas ? 'Aprovar selecionados (3)' : 'Aprovar para a lista de espera (3)').click();
    await tela.pronta();

    expect(titulo(tela)).toBe('Aprovar 3 pedidos?');
    expect(texto(tela)).toContain(esperado);
    tela.semChamada(`${API}/aprovar`);
  });

  it('aprova só os marcados, e mostra o resultado de cada um', async () => {
    const tela = await abrirPedidos([BIA, CAIO, DUDA], 1);
    marcas(tela)[1].click();
    await tela.pronta();
    tela.botao('Aprovar selecionados (2)').click();
    await tela.pronta();
    tela.botao('Confirmar').click();
    tela.botao('Confirmar').click();
    const chamada = tela.chamada(`${API}/aprovar`);
    expect(chamada.request.body).toEqual({ pessoas: ['id-bia', 'id-duda'] });
    chamada.flush(dados([CAIO], 0, [resposta(BIA, 'confirmado'), resposta(DUDA, 'espera')]));
    await tela.pronta();

    expect(texto(tela)).toContain('Bia Lima: vaga confirmada.');
    expect(texto(tela)).toContain('Duda Melo: na lista de espera.');
    expect(titulo(tela)).toBe('Pedidos (1)');
    expect(texto(tela)).toContain('A partida está lotada.');
    expect(marcas(tela).map((marca) => marca.checked)).toEqual([false]);
  });

  it('Voltar na confirmação não manda nada e mantém as marcações', async () => {
    const tela = await abrirPedidos();
    marcas(tela)[0].click();
    await tela.pronta();
    tela.botao('Aprovar selecionados (2)').click();
    await tela.pronta();
    tela.botao('Voltar').click();
    await tela.pronta();

    tela.semChamada(`${API}/aprovar`);
    expect(marcas(tela).map((marca) => marca.checked)).toEqual([false, true, true]);
  });

  it('o voltar do celular na confirmação volta para a lista, com as marcações', async () => {
    const tela = await abrirPedidos();
    marcas(tela)[0].click();
    await tela.pronta();
    tela.botao('Aprovar selecionados (2)').click();
    await tela.pronta();
    TestBed.inject(Location).back();
    await tela.pronta();

    expect(tela.router.url).toBe(ROTA);
    expect(titulo(tela)).toBe('Pedidos (3)');
    expect(marcas(tela).map((marca) => marca.checked)).toEqual([false, true, true]);
    tela.semChamada(API);
  });

  it('recarregar na confirmação mostra a lista: as marcações se perderam', async () => {
    const tela = await abrirPedidos([BIA, CAIO], 3, `${ROTA}?confirmar=sim`);
    expect(titulo(tela)).toBe('Pedidos (2)');

    tela.botao('Aprovar selecionados (2)').click();
    await tela.pronta();
    expect(titulo(tela)).toBe('Aprovar 2 pedidos?');
  });

  it('depois de aprovar na confirmação, o voltar do celular não cai nela de novo', async () => {
    const tela = await abrir('/termos');
    await tela.router.navigateByUrl(ROTA);
    await tela.pronta();
    tela.chamada(API).flush(dados([BIA, CAIO]));
    await tela.pronta();
    tela.botao('Aprovar selecionados (2)').click();
    await tela.pronta();
    tela.botao('Confirmar').click();
    tela
      .chamada(`${API}/aprovar`)
      .flush(dados([], 1, [resposta(BIA, 'confirmado'), resposta(CAIO, 'confirmado')]));
    await tela.pronta();
    expect(tela.router.url).toBe(ROTA);
    expect(texto(tela)).toContain('Bia Lima: vaga confirmada.');

    TestBed.inject(Location).back();
    await tela.pronta();
    expect(tela.router.url).toBe('/termos');
  });

  it('aberta pela notificação, a seta leva à partida e depois a Jogos', async () => {
    const tela = await abrirPedidos();
    tela.seta().click();
    await tela.pronta();
    expect(tela.router.url).toBe('/p/abcde23456');

    expect(tela.seta().getAttribute('href')).toBe('/jogos');
    tela.seta().click();
    await tela.pronta();
    expect(tela.router.url).toBe('/jogos');
  });

  it('com um só marcado, aprova sem perguntar, e o foco vai para o resultado', async () => {
    const tela = await abrirPedidos([BIA, CAIO]);
    marcas(tela)[1].click();
    await tela.pronta();
    tela.botao('Aprovar selecionados (1)').click();
    tela.chamada(`${API}/aprovar`).flush(dados([CAIO], 2, [resposta(BIA, 'confirmado')]));
    await tela.pronta();

    expect(titulo(tela)).toBe('Pedidos (1)');
    expect(document.activeElement).toBe(tela.elemento.querySelector('h1'));
  });

  it('respondido o último pedido, a lista diz que acabou', async () => {
    const tela = await abrirPedidos([BIA]);
    tela.botao('Aprovar selecionados (1)').click();
    tela.chamada(`${API}/aprovar`).flush(dados([], 2, [resposta(BIA, 'confirmado')]));
    await tela.pronta();

    expect(titulo(tela)).toBe('Pedidos');
    expect(texto(tela)).toContain('Nenhum pedido esperando resposta.');
  });

  it('RN-71: quem chegou depois vê quem respondeu, e quando', async () => {
    const tela = await abrirPedidos();
    tela.botao('Aprovar selecionados (3)').click();
    await tela.pronta();
    tela.botao('Confirmar').click();
    tela
      .chamada(`${API}/aprovar`)
      .flush(
        dados([], 1, [
          resposta(BIA, 'confirmado', { agora: false }),
          resposta(CAIO, 'recusado', { agora: false }),
          resposta(DUDA, 'cancelado', { agora: false, por: null, em: null }),
        ]),
      );
    await tela.pronta();

    expect(texto(tela)).toContain(
      'O pedido de Bia Lima já tinha sido aprovado por Ana Souza (hoje, às 18h20).',
    );
    expect(texto(tela)).toContain(
      'O pedido de Caio Reis já tinha sido recusado por Ana Souza (hoje, às 18h20).',
    );
    expect(texto(tela)).toContain('O pedido de Duda Melo foi cancelado.');
  });

  it('se a aprovação falha, o erro aparece na confirmação, e dá para tentar de novo', async () => {
    const tela = await abrirPedidos();
    tela.botao('Aprovar selecionados (3)').click();
    await tela.pronta();
    tela.botao('Confirmar').click();
    tela.chamada(`${API}/aprovar`).error(new ProgressEvent('error'));
    await tela.pronta();

    expect(texto(tela)).toContain('Sem conexão. Tente de novo.');
    expect(tela.botao('Confirmar').disabled).toBe(false);
  });

  describe('o detalhe', () => {
    it('mostra a mensagem, o telefone e a conversa no WhatsApp (RN-04 e RN-66)', async () => {
      const tela = await abrirPedidos();
      await abrirNome(tela, 'Caio Reis');

      expect(tela.router.url).toBe(`${ROTA}?pessoa=id-caio`);
      expect(titulo(tela)).toBe('Caio Reis');
      expect(tela.elemento.querySelector('blockquote')!.textContent).toBe('Sou amigo\nda Ana');
      expect(texto(tela)).toContain('(49) 98888-7777');
      const conversa = tela.link('Conversar no WhatsApp');
      expect(conversa.href).toBe('https://wa.me/5549988887777');
      expect(conversa.target).toBe('_blank');
    });

    it('voltar mantém as marcações', async () => {
      const tela = await abrirPedidos();
      marcas(tela)[0].click();
      await tela.pronta();
      await abrirNome(tela, 'Caio Reis');
      TestBed.inject(Location).back();
      await tela.pronta();

      expect(tela.router.url).toBe(ROTA);
      expect(marcas(tela).map((marca) => marca.checked)).toEqual([false, true, true]);
      tela.semChamada(API);
    });

    it('aprovar volta para a lista com o resultado', async () => {
      const tela = await abrirPedidos();
      await abrirNome(tela, 'Bia Lima');
      tela.botao('Aprovar').click();
      const chamada = tela.chamada(`${API}/aprovar`);
      expect(chamada.request.body).toEqual({ pessoas: ['id-bia'] });
      chamada.flush(dados([CAIO, DUDA], 2, [resposta(BIA, 'confirmado')]));
      await tela.pronta();

      expect(tela.router.url).toBe(ROTA);
      expect(texto(tela)).toContain('Bia Lima: vaga confirmada.');
      expect(nomes(tela)).toEqual(['Marcar Caio Reis', 'Marcar Duda Melo']);
    });

    it('lotada, o botão diz que é para a lista de espera (RN-30)', async () => {
      const tela = await abrirPedidos([BIA], 0);
      await abrirNome(tela, 'Bia Lima');
      expect(tela.botao('Aprovar para a lista de espera')).toBeDefined();
      expect(tela.botao('Aprovar')).toBeUndefined();
    });

    it('recusar avisa que não tem volta, e vem sem motivo (RN-33 e RN-69)', async () => {
      const tela = await abrirPedidos();
      await abrirNome(tela, 'Caio Reis');
      tela.botao('Recusar').click();
      await tela.pronta();

      expect(titulo(tela)).toBe('Recusar Caio?');
      expect(texto(tela)).toContain('Caio não poderá pedir de novo nesta partida.');
      expect(tela.opcoes('motivo')).toEqual([
        'Sem motivo',
        'Time já fechado com o grupo',
        'Nível diferente do esperado',
        'Histórico de faltas ou desistências tardias',
      ]);
      expect(tela.opcoes('motivo', '[aria-pressed=true]')).toEqual(['Sem motivo']);

      tela.botao('Voltar').click();
      await tela.pronta();
      expect(titulo(tela)).toBe('Caio Reis');
      tela.semChamada(`${API}/recusar`);
    });

    it.each([
      ['Sem motivo', null],
      ['Nível diferente do esperado', 'nivel'],
    ])('recusa com "%s"', async (opcao, motivo) => {
      const tela = await abrirPedidos();
      await abrirNome(tela, 'Caio Reis');
      tela.botao('Recusar').click();
      await tela.pronta();
      await tela.escolher('motivo', opcao);
      tela.botao('Recusar').click();
      const chamada = tela.chamada(`${API}/recusar`);
      expect(chamada.request.body).toEqual({ pessoa: 'id-caio', motivo });
      chamada.flush(dados([BIA, DUDA], 3, [resposta(CAIO, 'recusado')]));
      await tela.pronta();

      expect(tela.router.url).toBe(ROTA);
      expect(texto(tela)).toContain('Caio Reis: pedido recusado.');
    });

    it('aberto direto pelo endereço, volta para a lista', async () => {
      const tela = await abrirPedidos([BIA], 3, `${ROTA}?pessoa=id-bia`);
      const voltar = tela.elemento.querySelector<HTMLAnchorElement>('a[aria-label=Voltar]')!;
      expect(voltar.getAttribute('href')).toBe(ROTA);

      tela.botao('Aprovar').click();
      tela.chamada(`${API}/aprovar`).flush(dados([], 2, [resposta(BIA, 'confirmado')]));
      await tela.pronta();
      expect(tela.router.url).toBe(ROTA);
    });

    it('de quem já não espera resposta, diz isso', async () => {
      const tela = await abrirPedidos([BIA], 3, `${ROTA}?pessoa=id-caio`);
      expect(texto(tela)).toContain('Este pedido não espera mais resposta.');
      expect(tela.link('Ver os pedidos').getAttribute('href')).toBe(ROTA);
    });
  });

  it('quem não organiza vê a mensagem e o caminho de volta', async () => {
    const tela = await abrir(ROTA);
    const mensagem = 'Só quem organiza a partida pode fazer isso.';
    await tela.recusar(API, 'SO_QUEM_ORGANIZA', mensagem, 403);

    expect(texto(tela)).toContain(mensagem);
    expect(tela.link('Ver a partida').getAttribute('href')).toBe('/p/abcde23456');
    expect(tela.botao('Tentar de novo')).toBeUndefined();
  });

  it('sem login, entra e volta para cá', async () => {
    localStorage.clear();
    const tela = await abrir(ROTA);
    expect(tela.router.url).toBe('/entrar');
    expect(localStorage.getItem('vk.acao')).toContain(ROTA);
  });
});
