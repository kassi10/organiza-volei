import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { MeuLugar, PartidaDaApi } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { NavegadorDeTeste, simularIphone } from '../../testes/navegador-de-teste';
import {
  confirmadoDeTeste,
  lugarDeTeste,
  outroJogoDeTeste,
  partidaDeTeste,
} from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const ROTA = '/p/abcde23456';
const NAO_ADMIN: Partial<PartidaDaApi> = {
  souAdmin: false,
  souOrganizador: false,
  convidados: null,
  coOrganizadores: null,
};
const SEM_LOGIN: Partial<PartidaDaApi> = {
  ...NAO_ADMIN,
  souConfirmado: false,
  organizador: null,
  confirmados: null,
  orientacoes: null,
};
const QUEM_SO_OLHA: Partial<PartidaDaApi> = {
  ...NAO_ADMIN,
  souConfirmado: false,
  orientacoes: null,
};

/** A linha que aparece no lugar do botão (RN-35). */
const JA_JOGA = 'Você já está confirmado em Vôlei de areia, qui, 24/12, às 19h , nesse horário.';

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
    expect(texto(tela)).not.toContain('Compartilhar');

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
        confirmadoDeTeste({ pessoa: null, posicoes: ['ponteiro', 'oposto'] }),
        confirmadoDeTeste({ pessoa: null, nome: 'Bia Lima', posicoes: ['qualquer'] }),
      ],
      quantosConfirmados: 2,
    });

    expect(texto(tela)).toContain('Organizada por Ana Souza');
    const linhas = [...tela.elemento.querySelectorAll('.confirmados li')].map(textoDe);
    expect(linhas).toEqual(['Ana Souza Ponteiro, oposto', 'Bia Lima Jogo em qualquer']);
    expect(texto(tela)).not.toContain('Orientações');
    expect(texto(tela)).not.toContain('Compartilhar');
  });

  it('o confirmado vê as orientações', async () => {
    const tela = await abrirPartida(NAO_ADMIN);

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
    expect(texto(tela)).not.toContain('Compartilhar');
  });

  describe('desistir (documento 08, seções 3 e 4)', () => {
    const DESISTENCIA = '/partidas/abcde23456/desistencia';
    const JOGO: Partial<PartidaDaApi> = { ...NAO_ADMIN, fila: null };

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T22:00:00Z') });
    });

    afterEach(() => vi.useRealTimers());

    it('dentro do prazo, avisa que não fica registro (RN-78)', async () => {
      const tela = await abrirPartida(JOGO);
      expect(texto(tela)).toContain('Pode desistir sem registro até qua, 23/12, às 20h.');
      tela.botao('Desistir').click();
      await tela.pronta();
      expect(texto(tela)).toContain('Isso não fica registrado.');
      expect(tela.campo('justificativa')).toBeNull();

      tela.botao('Desistir').click();
      const chamada = tela.chamada(DESISTENCIA);
      expect(chamada.request.body).toEqual({ justificativa: '' });
      chamada.flush(partidaDeTeste({ ...QUEM_SO_OLHA, minha: null, confirmados: [] }));
      await tela.pronta();
      expect(texto(tela)).not.toContain('Sua vaga está confirmada');
      expect(tela.botao('Pedir para participar')).toBeDefined();
    });

    it('fora do prazo, avisa do registro e aceita a justificativa (RN-79)', async () => {
      vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
      const tela = await abrirPartida(JOGO);
      tela.botao('Desistir').click();
      await tela.pronta();
      expect(texto(tela)).toContain('fica registrado como desistência tardia');
      await tela.digitar('justificativa', 'torci o tornozelo');
      tela.botao('Desistir mesmo assim').click();
      const { request } = tela.chamada(DESISTENCIA);
      expect(request.body).toEqual({ justificativa: 'torci o tornozelo' });
    });

    it('o organizador vê quem assume (RN-81)', async () => {
      const tela = await abrirPartida({ quemAssume: 'Bia Lima' });
      tela.botao('Desistir').click();
      await tela.pronta();
      expect(texto(tela)).toContain('A organização passa para Bia Lima');
    });

    it('sem ninguém para assumir, o organizador não pode', async () => {
      const tela = await abrirPartida();
      tela.botao('Desistir').click();
      await tela.pronta();
      expect(texto(tela)).toContain('Não há ninguém para assumir a organização.');
      expect(tela.botao('Desistir')).toBeUndefined();
    });

    it('com o jogo começado, não há como desistir', async () => {
      const tela = await abrirPartida({ ...JOGO, inicio: '2026-12-19T22:00:00.000Z' });
      expect(tela.botao('Desistir')).toBeUndefined();
    });
  });

  describe('quem joga e quem espera (documento 08, seção 5)', () => {
    const BIA = confirmadoDeTeste({ pessoa: 'bia', nome: 'Bia Lima', podeRemover: true });
    const CAIO = { pessoa: 'caio', nome: 'Caio Reis', eu: false, podeRemover: true };
    const DUDA = { pessoa: 'duda', nome: 'Duda Melo', eu: false, podeRemover: true };
    const CHEIA: Partial<PartidaDaApi> = {
      confirmados: [confirmadoDeTeste({ eu: true }), BIA],
      quantosConfirmados: 2,
      vagasRestantes: 1,
      fila: [CAIO, DUDA],
    };
    const remover = (tela: TelaAberta, nome: string) =>
      tela.elemento.querySelector<HTMLElement>(`[aria-label="Remover ${nome} da partida"]`);

    it('a pessoa se vê em destaque', async () => {
      const tela = await abrirPartida(CHEIA);
      const eu = [...tela.elemento.querySelectorAll('.confirmados .eu')].map(textoDe);
      expect(eu).toEqual(['Ana Souza Você']);
    });

    it('o admin remove, depois de confirmar (RN-84)', async () => {
      const tela = await abrirPartida(CHEIA);
      expect(remover(tela, 'Ana Souza')).toBeNull();
      remover(tela, 'Bia Lima')!.click();
      await tela.pronta();
      expect(texto(tela)).toContain('não poderá pedir de novo nesta partida');
      tela.semChamada('/partidas/abcde23456/jogadores/bia');

      tela.botao('Remover').click();
      const chamada = tela.chamada('/partidas/abcde23456/jogadores/bia');
      expect(chamada.request.method).toBe('DELETE');
      chamada.flush(partidaDeTeste());
      await tela.pronta();
      expect(texto(tela)).not.toContain('Bia Lima');
    });

    it('com vaga, oferece ao primeiro da fila, e não chama fixos (D-122)', async () => {
      const tela = await abrirPartida(CHEIA);
      const fila = [...tela.elemento.querySelectorAll('.fila li')].map(textoDe);
      expect(fila).toEqual(['1º Caio Reis Remover', '2º Duda Melo Remover']);
      expect(tela.link('Adicionar fixos')).toBeUndefined();
      tela.botao('Oferecer a vaga a Caio Reis').click();
      const { request } = tela.chamada('/partidas/abcde23456/oferta');
      expect(request.body).toEqual({ pessoa: 'caio' });
    });

    it('lotada, não há vaga para oferecer', async () => {
      const tela = await abrirPartida({ ...CHEIA, vagasRestantes: 0 });
      expect(texto(tela)).toContain('Lista de espera (2)');
      expect(tela.botao('Oferecer a vaga a Caio Reis')).toBeUndefined();
    });

    it('quem não organiza não vê a fila nem remove ninguém', async () => {
      const outros = [confirmadoDeTeste({ pessoa: null })];
      const tela = await abrirPartida({ ...QUEM_SO_OLHA, confirmados: outros, fila: null });
      expect(texto(tela)).not.toContain('Lista de espera');
      expect(texto(tela)).not.toContain('Remover');
    });
  });

  describe('o lugar de quem abre (documento 05, seção 5.2)', () => {
    const CHAMAR = [
      'Quero jogar',
      'Quero entrar na lista de espera',
      'Pedir para participar',
      'Pedir lugar na lista de espera',
    ];
    const LOTADA: Partial<PartidaDaApi> = { vagasRestantes: 0, faltamParaOMinimo: 0 };
    const DE_FORA: Partial<PartidaDaApi> = { ...QUEM_SO_OLHA, minha: null, pedidosPendentes: null };
    const meu = (mudancas: Partial<MeuLugar>): Partial<PartidaDaApi> => ({
      ...DE_FORA,
      minha: lugarDeTeste({
        situacao: 'pendente',
        posicoes: ['central'],
        pedidoEm: '2026-12-19T21:02:00.000Z',
        ...mudancas,
      }),
    });
    const botoesDePedir = (tela: TelaAberta) => CHAMAR.filter((texto) => tela.botao(texto));

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T22:00:00Z') });
    });

    afterEach(() => vi.useRealTimers());

    it.each([
      ['sem login', false, {}, 'Quero jogar'],
      ['sem login, lotada', false, LOTADA, 'Quero entrar na lista de espera'],
      ['com login', true, {}, 'Pedir para participar'],
      ['com login, lotada', true, LOTADA, 'Pedir lugar na lista de espera'],
    ])('%s', async (_nome, logada, mudancas, botao) => {
      const quem = logada ? DE_FORA : { ...DE_FORA, ...SEM_LOGIN };
      const tela = await abrirPartida({ ...quem, ...mudancas }, logada);
      expect(botoesDePedir(tela)).toEqual([botao]);

      tela.botao(botao).click();
      await tela.pronta();
      expect(tela.router.url).toBe(logada ? `${ROTA}/pedir` : '/entrar');
      if (!logada) {
        expect(localStorage.getItem('vk.acao')).toContain(`${ROTA}/pedir`);
      }
    });

    it('quem já joga em outra nesse horário vê qual é, no lugar do botão (RN-35)', async () => {
      const tela = await abrirPartida({ ...DE_FORA, outroJogo: outroJogoDeTeste() });
      expect(botoesDePedir(tela)).toEqual([]);
      expect(texto(tela)).toContain(JA_JOGA);
      const link = tela.link('Vôlei de areia, qui, 24/12, às 19h');
      expect(link.getAttribute('href')).toBe('/p/areia22222');

      // Abre a outra partida na mesma página, que precisa buscar de novo.
      link.click();
      await tela.pronta();
      tela.chamada('/partidas/areia22222').flush(partidaDeTeste({ modalidade: 'areia' }));
      await tela.pronta();
      expect(tela.elemento.querySelector('h1')!.textContent).toContain('Vôlei de areia');
    });

    it('se a sessão venceu com o app aberto, Quero jogar passa pelo login', async () => {
      const tela = await abrirPartida({ ...DE_FORA, ...SEM_LOGIN });

      tela.botao('Quero jogar').click();
      await tela.pronta();

      expect(tela.router.url).toBe('/entrar');
    });

    it('quem pediu vê que está esperando, e pode cancelar (RN-32)', async () => {
      const tela = await abrirPartida(meu({}));
      expect(texto(tela)).toContain('Aguardando aprovação Pedido enviado hoje, às 18h02.');
      expect(botoesDePedir(tela)).toEqual([]);

      tela.botao('Cancelar pedido').click();
      await tela.pronta();
      tela.semChamada('/partidas/abcde23456/pedido');
      expect(texto(tela)).toContain('Cancelar o pedido?');
      tela.botao('Sim, cancelar').click();
      tela.botao('Sim, cancelar').click();
      const chamada = tela.chamada('/partidas/abcde23456/pedido');
      expect(chamada.request.method).toBe('DELETE');
      chamada.flush(partidaDeTeste(DE_FORA));
      await tela.pronta();
      expect(texto(tela)).not.toContain('Aguardando aprovação');
      expect(botoesDePedir(tela)).toEqual(['Pedir para participar']);
    });

    it('cancelar um pedido que acabou de ser aprovado mostra o que aconteceu', async () => {
      const tela = await abrirPartida(meu({}));
      tela.botao('Cancelar pedido').click();
      await tela.pronta();
      tela.botao('Sim, cancelar').click();
      await tela.recusar(
        '/partidas/abcde23456/pedido',
        'PEDIDO_JA_RESPONDIDO',
        'Seu pedido já foi respondido.',
      );
      tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(meu({ situacao: 'confirmado' })));
      await tela.pronta();

      expect(texto(tela)).toContain('Seu pedido já foi respondido.');
      expect(texto(tela)).toContain('Sua vaga está confirmada');
    });

    it('na lista de espera, vê o lugar e pode sair (RN-72 e RN-73)', async () => {
      const tela = await abrirPartida({
        ...meu({ situacao: 'espera', lugarNaEspera: 2 }),
        ...LOTADA,
      });
      expect(texto(tela)).toContain('Lista de espera: 2º lugar');

      tela.botao('Sair da lista').click();
      await tela.pronta();
      tela.botao('Sim, sair').click();
      tela.chamada('/partidas/abcde23456/pedido').flush(partidaDeTeste({ ...DE_FORA, ...LOTADA }));
      await tela.pronta();
      expect(botoesDePedir(tela)).toEqual(['Pedir lugar na lista de espera']);
    });

    it.each<[string, Partial<PartidaDaApi>, string]>([
      ['confirmado', meu({ situacao: 'confirmado' }), 'Sua vaga está confirmada'],
      ['recusado', meu({ situacao: 'recusado' }), 'Você não pode pedir de novo nesta partida.'],
      ['com o jogo já começado', { ...DE_FORA, inicio: '2026-12-19T22:00:00.000Z' }, 'já começou'],
      ['encerrada', { ...DE_FORA, situacao: 'encerrada' }, 'Encerrada'],
    ])('%s, não há o que pedir', async (_nome, mudancas, esperado) => {
      const tela = await abrirPartida(mudancas);
      expect(texto(tela)).toContain(esperado);
      expect(botoesDePedir(tela)).toEqual([]);
      expect(tela.botao('Cancelar pedido')).toBeUndefined();
    });

    describe('o fixo convidado (seção 5.4)', () => {
      const PRESENCA = '/partidas/abcde23456/presenca';
      const CONVITE = meu({
        situacao: 'convidado',
        posicoes: [],
        pedidoEm: null,
        convidadoPor: 'Ana Souza',
        conviteAte: '2026-12-23T23:00:00.000Z',
      });

      it('marca a posição, confirma e passa a ver as orientações (RN-26 e RN-109)', async () => {
        const tela = await abrirPartida(CONVITE);
        expect(texto(tela)).toContain(
          'Você foi convidado por Ana Souza Confirme até qua, 23/12, às 20h. Depois disso, a vaga é liberada.',
        );
        expect(botoesDePedir(tela)).toEqual([]);
        expect(tela.botao('Mudar posição')).toBeUndefined();

        tela.botao('Confirmar presença').click();
        await tela.pronta();
        expect(texto(tela)).toContain('Marque pelo menos uma posição.');
        tela.semChamada(PRESENCA);

        await tela.escolher('posicoes', 'Central', 'Oposto');
        tela.botao('Confirmar presença').click();
        tela.botao('Confirmar presença').click();
        const chamada = tela.chamada(PRESENCA);
        expect(chamada.request.method).toBe('POST');
        expect(chamada.request.body).toEqual({ posicoes: ['central', 'oposto'] });
        const confirmada = meu({ situacao: 'confirmado', posicoes: ['central', 'oposto'] });
        chamada.flush(partidaDeTeste({ ...confirmada, orientacoes: 'Levar água' }));
        await tela.pronta();
        expect(texto(tela)).toContain('Sua vaga está confirmada');
        expect(texto(tela)).toContain('Orientações Levar água');
        expect(tela.botao('Confirmar presença')).toBeUndefined();
      });

      it('no rodízio, confirma com um toque', async () => {
        const tela = await abrirPartida({ ...CONVITE, jeitoDeJogar: 'rodizio' });
        expect(texto(tela)).not.toMatch(/posição/i);
        tela.botao('Confirmar presença').click();
        expect(tela.chamada(PRESENCA).request.body).toEqual({ posicoes: [] });
      });

      it('não vou: a página volta a ter o botão de qualquer pessoa (RN-65)', async () => {
        const tela = await abrirPartida(CONVITE);
        tela.botao('Não vou').click();
        const chamada = tela.chamada(PRESENCA);
        expect(chamada.request.method).toBe('DELETE');
        chamada.flush(partidaDeTeste(DE_FORA));
        await tela.pronta();
        expect(texto(tela)).not.toContain('Você foi convidado');
        expect(botoesDePedir(tela)).toEqual(['Pedir para participar']);
      });

      it('o convite que não vale mais diz isso, e deixa pedir', async () => {
        const tela = await abrirPartida({ ...CONVITE, jeitoDeJogar: 'rodizio' });
        tela.botao('Confirmar presença').click();
        const mensagem = 'Este convite não vale mais. Você pode pedir para participar.';
        await tela.recusar(PRESENCA, 'CONVITE_NAO_VALE', mensagem);
        tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(DE_FORA));
        await tela.pronta();
        expect(texto(tela)).toContain(mensagem);
        expect(botoesDePedir(tela)).toEqual(['Pedir para participar']);
      });

      describe('com outra partida no mesmo horário (RN-35 e RN-37)', () => {
        const SAI = [
          outroJogoDeTeste({ situacao: 'pendente' }),
          outroJogoDeTeste({ codigo: 'dupla22222', modalidade: 'futevolei', situacao: 'espera' }),
        ];
        const AVISO =
          'Ao confirmar, você sai de: Vôlei de areia, qui, 24/12, às 19h (pedido pendente) Futevôlei, qui, 24/12, às 19h (lista de espera)';

        it('antes de confirmar, diz de onde a pessoa sai', async () => {
          const tela = await abrirPartida({ ...CONVITE, vaiSairDe: SAI });
          expect(texto(tela)).not.toContain('você sai de');

          tela.botao('Confirmar presença').click();
          await tela.pronta();
          expect(texto(tela)).toContain('Marque pelo menos uma posição.');
          expect(texto(tela)).not.toContain('você sai de');

          await tela.escolher('posicoes', 'Central');
          tela.botao('Confirmar presença').click();
          await tela.pronta();
          expect(texto(tela)).toContain(AVISO);
          expect(document.activeElement?.textContent).toContain('Ao confirmar, você sai de:');
          expect(tela.botao('Não vou')).toBeUndefined();
          tela.semChamada(PRESENCA);

          tela.botao('Voltar').click();
          await tela.pronta();
          expect(tela.opcoes('posicoes', '[aria-pressed=true]')).toEqual(['Central']);
          tela.botao('Confirmar presença').click();
          await tela.pronta();
          tela.botao('Confirmar mesmo assim').click();
          const chamada = tela.chamada(PRESENCA);
          expect(chamada.request.body).toEqual({ posicoes: ['central'] });
          chamada.flush(partidaDeTeste(meu({ situacao: 'confirmado', posicoes: ['central'] })));
          await tela.pronta();
          expect(texto(tela)).toContain('Sua vaga está confirmada');
          expect(texto(tela)).not.toContain('você sai de');
        });

        it('sem conexão, o erro aparece na pergunta, e dá para tentar de novo', async () => {
          const tela = await abrirPartida({ ...CONVITE, jeitoDeJogar: 'rodizio', vaiSairDe: SAI });
          tela.botao('Confirmar presença').click();
          await tela.pronta();
          tela.botao('Confirmar mesmo assim').click();
          tela.chamada(PRESENCA).error(new ProgressEvent('error'));
          await tela.pronta();
          expect(texto(tela)).toContain(AVISO);
          expect(texto(tela)).toContain('Sem conexão. Tente de novo.');

          tela.botao('Confirmar mesmo assim').click();
          expect(tela.chamada(PRESENCA).request.body).toEqual({ posicoes: [] });
        });

        it('quem já joga em outra só pode dizer que não vai', async () => {
          const tela = await abrirPartida({ ...CONVITE, outroJogo: outroJogoDeTeste() });
          expect(texto(tela)).toContain('Você foi convidado por Ana Souza');
          expect(texto(tela)).toContain(JA_JOGA);
          expect(texto(tela)).not.toContain('Confirme até');
          expect(tela.opcoes('posicoes')).toEqual([]);
          expect(tela.botao('Confirmar presença')).toBeUndefined();

          tela.botao('Não vou').click();
          tela
            .chamada(PRESENCA)
            .flush(partidaDeTeste({ ...DE_FORA, outroJogo: outroJogoDeTeste() }));
          await tela.pronta();
          expect(texto(tela)).not.toContain('Você foi convidado');
          expect(texto(tela)).toContain(JA_JOGA);
        });

        it('se ela foi confirmada em outra com a tela aberta, a página mostra qual', async () => {
          const tela = await abrirPartida({ ...CONVITE, jeitoDeJogar: 'rodizio', vaiSairDe: SAI });
          tela.botao('Confirmar presença').click();
          await tela.pronta();
          tela.botao('Confirmar mesmo assim').click();
          const mensagem = 'Você já está confirmado em outra partida nesse horário.';
          await tela.recusar(PRESENCA, 'JA_JOGA_NO_HORARIO', mensagem);
          tela
            .chamada('/partidas/abcde23456')
            .flush(partidaDeTeste({ ...CONVITE, outroJogo: outroJogoDeTeste() }));
          await tela.pronta();
          expect(texto(tela)).toContain(JA_JOGA);
          expect(texto(tela)).not.toContain('você sai de');
          expect(tela.botao('Não vou')).toBeDefined();
        });
      });

      it('quem organiza e se convidou também confirma aqui (D-110)', async () => {
        const tela = await abrirPartida({
          jeitoDeJogar: 'rodizio',
          souConfirmado: false,
          minha: CONVITE.minha,
        });
        expect(texto(tela)).toContain('Falta confirmar a sua presença');
        expect(texto(tela)).not.toContain('Você foi convidado');
        expect(tela.botao('Confirmar presença')).toBeDefined();
      });
    });

    it('as vagas reservadas aparecem de outro jeito, e a conta fecha (RN-25)', async () => {
      const tela = await abrirPartida({ ...DE_FORA, vagasRestantes: 8 });
      const bolas = [...tela.elemento.querySelectorAll('.bolas span')].map(
        (bola) => bola.className,
      );
      expect(bolas).toEqual(['cheia', 'reservada', 'reservada', 'reservada', ...Array(8).fill('')]);
      expect(texto(tela)).toContain('8 vagas faltam 9 para o mínimo 3 reservadas para convidados');

      TestBed.resetTestingModule();
      const uma = await abrirPartida({ ...DE_FORA, vagasRestantes: 10 });
      expect(texto(uma)).toContain('1 reservada para convidado');
      TestBed.resetTestingModule();
      expect(texto(await abrirPartida(DE_FORA))).not.toContain('reservada');
    });

    describe.each<[string, Partial<PartidaDaApi>]>([
      ['com posição', {}],
      ['no rodízio', { jeitoDeJogar: 'rodizio' }],
    ])('quem virou co-organizador enquanto esperava, %s', (_nome, jogo) => {
      const ajudante = { ...jogo, souAdmin: true, souOrganizador: false };

      it('continua vendo o pedido, e pode cancelar (RN-32)', async () => {
        const tela = await abrirPartida({ ...meu({}), ...ajudante });
        expect(texto(tela)).toContain('Aguardando aprovação Pedido enviado hoje, às 18h02.');
        tela.botao('Cancelar pedido').click();
        await tela.pronta();
        tela.botao('Sim, cancelar').click();
        tela.chamada('/partidas/abcde23456/pedido').flush(partidaDeTeste());
      });

      it('continua vendo o lugar na fila, e pode sair (RN-72 e RN-73)', async () => {
        const tela = await abrirPartida({
          ...meu({ situacao: 'espera', lugarNaEspera: 2 }),
          ...LOTADA,
          ...ajudante,
        });
        expect(texto(tela)).toContain('Lista de espera: 2º lugar');
        expect(tela.botao('Sair da lista')).toBeDefined();
      });
    });

    it('quem está na partida muda a posição (RN-110)', async () => {
      const tela = await abrirPartida(meu({}));
      expect(texto(tela)).toContain('Sua posição: Central');

      tela.botao('Mudar posição').click();
      await tela.pronta();
      expect(tela.opcoes('posicoes', '[aria-pressed=true]')).toEqual(['Central']);
      await tela.escolher('posicoes', 'Central');
      tela.botao('Salvar').click();
      await tela.pronta();
      expect(texto(tela)).toContain('Marque pelo menos uma posição.');
      tela.semChamada('/partidas/abcde23456/posicao');

      await tela.escolher('posicoes', 'Oposto');
      tela.botao('Salvar').click();
      const chamada = tela.chamada('/partidas/abcde23456/posicao');
      expect(chamada.request.method).toBe('PUT');
      expect(chamada.request.body).toEqual({ posicoes: ['oposto'] });
      chamada.flush(partidaDeTeste(meu({ posicoes: ['oposto'] })));
      await tela.pronta();
      expect(texto(tela)).toContain('Sua posição: Oposto');
      expect(tela.botao('Salvar')).toBeUndefined();
    });

    it('no rodízio, não fala em posição', async () => {
      const tela = await abrirPartida({ ...meu({ posicoes: [] }), jeitoDeJogar: 'rodizio' });
      expect(texto(tela)).not.toMatch(/posição/i);
    });

    it('quem organiza vê os pedidos, e não pede para jogar', async () => {
      const tela = await abrirPartida({ pedidosPendentes: 3 });
      expect(tela.link('3 pedidos esperando resposta').getAttribute('href')).toBe(
        `${ROTA}/pedidos`,
      );
      expect(botoesDePedir(tela)).toEqual([]);

      TestBed.resetTestingModule();
      const um = await abrirPartida({ pedidosPendentes: 1, minha: null });
      expect(um.link('1 pedido esperando resposta')).toBeDefined();
      expect(botoesDePedir(um)).toEqual([]);

      TestBed.resetTestingModule();
      expect(texto(await abrirPartida())).not.toContain('esperando resposta');
    });
  });

  describe('o convite para receber avisos (documento 05, seção 7)', () => {
    const PERGUNTA = 'Quer ser avisado quando o organizador responder?';
    const comPedido = (pedidoEm: string, situacao: MeuLugar['situacao'] = 'pendente') => ({
      ...QUEM_SO_OLHA,
      minha: lugarDeTeste({ situacao, pedidoEm }),
    });
    const PEDIDO = comPedido('2026-12-19T21:02:00.000Z');

    afterEach(() => vi.unstubAllGlobals());

    async function abrirComChave(dados: Partial<PartidaDaApi>): Promise<TelaAberta> {
      const tela = await abrirPartida(dados);
      tela.chamada('/avisos/chave').flush({ chave: 'chave' });
      await tela.pronta();
      return tela;
    }

    it('depois do pedido, pergunta, e ativa no toque', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      const tela = await abrirComChave(PEDIDO);
      expect(texto(tela)).toContain(PERGUNTA);

      tela.botao('Permitir notificações').click();
      expect(navegador.perguntas).toBe(1);
      await tela.pronta();
      tela.chamada('/avisos/chave').flush({ chave: 'chave' });
      await tela.pronta();
      tela.chamada('/avisos/inscricao').flush(null);
      await tela.pronta();

      expect(texto(tela)).not.toContain(PERGUNTA);
      expect(texto(tela)).toContain('Os avisos vão chegar neste aparelho.');
    });

    it('Agora não esconde até o próximo pedido', async () => {
      new NavegadorDeTeste().instalar();
      const tela = await abrirComChave(PEDIDO);
      tela.botao('Agora não').click();
      await tela.pronta();
      expect(texto(tela)).not.toContain(PERGUNTA);

      for (const [pedidoEm, aparece] of [
        ['2026-12-19T21:02:00.000Z', false],
        ['2026-12-19T22:00:00.000Z', true],
      ] as const) {
        TestBed.resetTestingModule();
        new NavegadorDeTeste().instalar();
        const outra = await abrirComChave(comPedido(pedidoEm));
        expect(texto(outra).includes(PERGUNTA)).toBe(aparece);
      }
    });

    it('com a permissão negada na hora, o convite some', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      navegador.resposta = 'denied';
      const tela = await abrirComChave(PEDIDO);
      tela.botao('Permitir notificações').click();
      await tela.pronta();

      expect(texto(tela)).not.toContain(PERGUNTA);
      tela.semChamada('/avisos/inscricao');
    });

    it('no iPhone, mostra o passo a passo, e não o botão', async () => {
      simularIphone();
      const tela = await abrirComChave(PEDIDO);

      expect(texto(tela)).toContain(PERGUNTA);
      expect(texto(tela)).toContain('Adicionar à Tela de Início');
      expect(tela.botao('Permitir notificações')).toBeUndefined();
      expect(tela.botao('Agora não')).toBeDefined();
    });

    it('sem suporte, ou sem pedido esperando resposta, não aparece', async () => {
      const semSuporte = await abrirPartida(PEDIDO);
      expect(texto(semSuporte)).not.toContain(PERGUNTA);

      TestBed.resetTestingModule();
      new NavegadorDeTeste().instalar();
      const confirmado = await abrirPartida(comPedido('2026-12-19T21:02:00.000Z', 'confirmado'));
      expect(texto(confirmado)).not.toContain(PERGUNTA);
      confirmado.semChamada('/avisos/chave');
    });
  });

  describe('compartilhar, só para o admin', () => {
    it('abre o WhatsApp com a mensagem pronta', async () => {
      const tela = await abrirPartida();
      const botao = tela.link('Compartilhar');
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

  it('de quem veio do app, a seta volta para a tela anterior', async () => {
    const tela = await abrir('/termos');
    await tela.router.navigateByUrl(ROTA);
    await tela.pronta();
    tela.seta().click();
    await tela.pronta();
    expect(tela.router.url).toBe('/termos');
  });

  it('depois de pedir, a seta de quem veio do WhatsApp ainda leva a Jogos', async () => {
    const deFora = { souAdmin: false, souConfirmado: false, minha: null, jeitoDeJogar: 'rodizio' };
    const tela = await abrirPartida(deFora as Partial<PartidaDaApi>);
    tela.botao('Pedir para participar').click();
    await tela.pronta();
    tela.chamada('/partidas/abcde23456').flush(partidaDeTeste(deFora as Partial<PartidaDaApi>));
    await tela.pronta();
    await tela.enviar();
    tela.chamada('/partidas/abcde23456/pedido').flush(partidaDeTeste());
    await tela.pronta();
    expect(tela.router.url).toBe(ROTA);

    expect(tela.seta().getAttribute('href')).toBe('/jogos');
    tela.seta().click();
    await tela.pronta();
    expect(tela.router.url).toBe('/jogos');
  });
});
