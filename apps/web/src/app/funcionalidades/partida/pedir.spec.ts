import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { PartidaDaApi } from '@voleka/contratos';
import { AcaoPendenteService } from '../../nucleo/sessao/acao-pendente.service';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { lugarDeTeste, outroJogoDeTeste, partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const PARTIDA = '/p/abcde23456';
const ROTA = `${PARTIDA}/pedir`;
const DE_FORA: Partial<PartidaDaApi> = {
  souAdmin: false,
  souOrganizador: false,
  souConfirmado: false,
  orientacoes: null,
  minha: null,
  pedidosPendentes: null,
  convidados: null,
  coOrganizadores: null,
};

describe('Pedir para participar', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T22:00:00Z') });
  });

  afterEach(() => vi.useRealTimers());

  const texto = (tela: TelaAberta) => textoDe(tela.elemento);

  async function abrirPedido(mudancas: Partial<PartidaDaApi> = {}): Promise<TelaAberta> {
    const tela = await abrir(ROTA);
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste({ ...DE_FORA, ...mudancas }));
    await tela.pronta();
    return tela;
  }

  it('diz o que o organizador vai ver, e manda a posição e a mensagem', async () => {
    const tela = await abrirPedido();
    expect(tela.elemento.querySelector('h1')!.textContent).toContain('Pedir para participar');
    expect(texto(tela)).toContain('qui, 24/12, 20h às 22h');
    expect(texto(tela)).toContain('seu nome, seu telefone');
    expect(tela.campo('mensagem').maxLength).toBe(200);

    await tela.escolher('posicoes', 'Central', 'Oposto');
    await tela.digitar('mensagem', 'Sou amiga do Bruno');
    await tela.enviar();
    await tela.enviar();
    const chamada = tela.chamada('/partidas/abcde23456/pedido');
    expect(chamada.request.method).toBe('POST');
    expect(chamada.request.body).toEqual({
      posicoes: ['central', 'oposto'],
      mensagem: 'Sou amiga do Bruno',
    });
    chamada.flush(partidaDeTeste(DE_FORA));
    await tela.pronta();
    expect(tela.router.url).toBe(PARTIDA);
  });

  it('voltar durante o envio não tira a pessoa da partida quando a resposta chega', async () => {
    const tela = await abrir('/termos');
    await tela.router.navigateByUrl(PARTIDA);
    await tela.pronta();
    await tela.router.navigateByUrl(ROTA);
    await tela.pronta();
    const jogo = partidaDeTeste({ ...DE_FORA, jeitoDeJogar: 'rodizio' });
    tela.chamadas('/partidas/abcde23456').at(-1)!.flush(jogo);
    await tela.pronta();
    await tela.enviar();
    TestBed.inject(Location).back();
    await tela.pronta();
    expect(tela.router.url).toBe(PARTIDA);

    tela.chamada('/partidas/abcde23456/pedido').flush(jogo);
    await tela.pronta();
    expect(tela.router.url).toBe(PARTIDA);
  });

  it('sem marcar a posição, o erro aparece nela, e nada é enviado (RN-108)', async () => {
    const tela = await abrirPedido();
    await tela.enviar();

    expect(textoDe(tela.elemento.querySelector('#posicoes-erro')!)).toBe(
      'Marque pelo menos uma posição.',
    );
    tela.semChamada('/partidas/abcde23456/pedido');
    await tela.escolher('posicoes', 'Central');
    expect(tela.elemento.querySelector('#posicoes-erro')).toBeNull();
  });

  it('no rodízio, não pergunta a posição', async () => {
    const tela = await abrirPedido({ jeitoDeJogar: 'rodizio' });
    expect(tela.elemento.querySelector('#posicoes')).toBeNull();

    await tela.enviar();
    expect(tela.chamada('/partidas/abcde23456/pedido').request.body).toEqual({
      posicoes: [],
      mensagem: '',
    });
  });

  it('lotada, avisa que o pedido é para a lista de espera (RN-30)', async () => {
    const tela = await abrirPedido({ vagasRestantes: 0 });
    expect(tela.elemento.querySelector('h1')!.textContent).toContain(
      'Pedir lugar na lista de espera',
    );
    expect(texto(tela)).toContain('A partida está lotada.');
  });

  it('o erro da API aparece, e o que a pessoa escreveu continua lá', async () => {
    const tela = await abrirPedido({ jeitoDeJogar: 'rodizio' });
    await tela.digitar('mensagem', 'Oi');
    await tela.enviar();
    await tela.recusar(
      '/partidas/abcde23456/pedido',
      'MUITOS_PEDIDOS',
      'Você já fez muitos pedidos hoje. Tente de novo amanhã.',
      429,
    );

    expect(texto(tela)).toContain('Tente de novo amanhã.');
    expect(tela.campo('mensagem').value).toBe('Oi');
    expect(tela.router.url).toBe(ROTA);
  });

  it('quem foi confirmada em outra com a tela aberta volta para a partida, que diz qual', async () => {
    const tela = await abrirPedido({ jeitoDeJogar: 'rodizio' });
    await tela.enviar();
    const mensagem = 'Você já está confirmado em outra partida nesse horário.';
    await tela.recusar('/partidas/abcde23456/pedido', 'JA_JOGA_NO_HORARIO', mensagem);
    expect(tela.router.url).toBe(PARTIDA);
  });

  it.each<[string, Partial<PartidaDaApi>]>([
    ['já pediu', { minha: lugarDeTeste({ situacao: 'pendente', posicoes: ['central'] }) }],
    ['organiza', { souAdmin: true, minha: null }],
    ['chegou depois do começo', { inicio: '2026-12-19T22:00:00.000Z' }],
    ['chegou depois do fim', { situacao: 'encerrada' }],
    ['já joga em outra nesse horário', { outroJogo: outroJogoDeTeste() }],
  ])('quem %s volta para a partida', async (_nome, mudancas) => {
    const tela = await abrirPedido(mudancas);
    expect(tela.router.url).toBe(PARTIDA);
  });

  it('sem login, entra e cai aqui de novo (D-31)', async () => {
    localStorage.clear();
    const tela = await abrir(ROTA);

    expect(tela.router.url).toBe('/entrar');
    expect(localStorage.getItem('vk.acao')).toContain(ROTA);
  });

  describe('o fixo que entrou por Quero jogar (D-31)', () => {
    const CONVITE = lugarDeTeste({ situacao: 'convidado', convidadoPor: 'Ana Souza' });
    const RODIZIO: Partial<PartidaDaApi> = { ...DE_FORA, jeitoDeJogar: 'rodizio', minha: CONVITE };
    const PRESENCA = '/partidas/abcde23456/presenca';

    /** Como depois do login: a ação guardada continua. */
    async function continuar(mudancas: Partial<PartidaDaApi>): Promise<TelaAberta> {
      const tela = await abrir('/termos');
      const acoes = TestBed.inject(AcaoPendenteService);
      acoes.guardar({ rota: ROTA, acao: 'jogar' });
      await acoes.continuar();
      return responder(tela, mudancas);
    }

    async function responder(
      tela: TelaAberta,
      mudancas: Partial<PartidaDaApi>,
    ): Promise<TelaAberta> {
      await tela.pronta();
      tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(mudancas));
      await tela.pronta();
      return tela;
    }

    it('sem posição para informar, a presença é confirmada sozinha', async () => {
      const tela = await continuar(RODIZIO);
      const chamada = tela.chamada(PRESENCA);
      expect(chamada.request.body).toEqual({ posicoes: [] });
      chamada.flush(partidaDeTeste(RODIZIO));
      await tela.pronta();
      expect(tela.router.url).toBe(PARTIDA);
    });

    it('se a confirmação falha, a página da partida mostra o convite', async () => {
      const tela = await continuar(RODIZIO);
      tela.chamada(PRESENCA).error(new ProgressEvent('error'));
      await tela.pronta();
      expect(tela.router.url).toBe(PARTIDA);
    });

    it.each<[string, Partial<PartidaDaApi>]>([
      ['sai de outra partida', { vaiSairDe: [outroJogoDeTeste({ situacao: 'pendente' })] }],
      ['já joga em outra', { outroJogo: outroJogoDeTeste() }],
    ])('quem %s decide na página da partida (seção 6)', async (_nome, mudancas) => {
      const tela = await continuar({ ...RODIZIO, ...mudancas });
      tela.semChamada(PRESENCA);
      expect(tela.router.url).toBe(PARTIDA);
    });

    it('com posição para informar, o convite abre na página da partida', async () => {
      const tela = await continuar({ ...DE_FORA, minha: CONVITE });
      tela.semChamada(PRESENCA);
      expect(tela.router.url).toBe(PARTIDA);
    });

    it('o endereço copiado desta tela não confirma ninguém', async () => {
      const deFora = await continuar(DE_FORA);
      expect(deFora.botao('Enviar pedido')).toBeDefined();
      const copiado = deFora.router.url;
      expect(copiado).toBe(ROTA);

      for (const rota of [copiado, `${ROTA}?acao=jogar`]) {
        TestBed.resetTestingModule();
        const tela = await responder(await abrir(rota), RODIZIO);
        tela.semChamada(PRESENCA);
        expect(tela.router.url).toBe(PARTIDA);
      }
    });

    it('a ação vale uma vez: voltar a esta tela não confirma', async () => {
      const tela = await continuar(DE_FORA);
      expect(TestBed.inject(Location).getState()).not.toHaveProperty('acao');
      expect(tela.botao('Enviar pedido')).toBeDefined();
    });
  });

  it('sem conexão, deixa tentar de novo', async () => {
    const tela = await abrir(ROTA);
    tela.chamada('/partidas/abcde23456').error(new ProgressEvent('error'));
    await tela.pronta();
    tela.botao('Tentar de novo').click();
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(DE_FORA));
    await tela.pronta();
    expect(tela.botao('Enviar pedido')).toBeDefined();
  });
});
