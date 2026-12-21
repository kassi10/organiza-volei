import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { type Event as EventoDaRota, NavigationEnd, Scroll } from '@angular/router';
import type { MeuHorario, NovaPartida, PartidaCriada } from '@voleka/contratos';
import type { Subject } from 'rxjs';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { outroJogoDeTeste, partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const ROTA = '/partidas/nova';

const criada = (dados: Partial<PartidaCriada> = {}): PartidaCriada => ({
  ...partidaDeTeste(),
  comOutrosDados: false,
  ...dados,
});

describe('Criar partida', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-19T12:00:00Z'));
  });

  afterEach(() => vi.useRealTimers());

  const titulo = (tela: TelaAberta) => tela.elemento.querySelector('h1')!.textContent;
  const texto = (tela: TelaAberta) => tela.elemento.textContent!.replace(/\s+/g, ' ');

  async function preencherJogo(tela: TelaAberta): Promise<void> {
    await tela.escolher('modalidade', 'Quadra');
    await tela.escolher('categoria', 'Misto');
    await tela.escolher('nivel', 'Intermediário', 'Avançado');
    await tela.escolher('jeitoDeJogar', 'Posições definidas');
  }

  async function preencherQuando(tela: TelaAberta): Promise<void> {
    await tela.digitar('data', '2026-12-24');
    await tela.marcarHora('hora', '20:00');
    await tela.escolher('temQuadra', 'Sim');
    await tela.digitar('quadra', 'Arena Exemplo');
  }

  /** Abre e preenche o necessário, até chegar no passo pedido. */
  async function abrirNoPasso(passo: number): Promise<TelaAberta> {
    const tela = await abrir(ROTA);
    if (passo > 1) {
      await preencherJogo(tela);
      await tela.enviar();
    }
    if (passo > 2) {
      await preencherQuando(tela);
      await tela.enviar();
    }
    if (passo > 3) {
      await tela.escolher('posicoes', 'Ponteiro');
      await tela.enviar();
    }
    return tela;
  }

  it('do começo ao fim, manda a partida inteira e abre a página dela', async () => {
    const tela = await abrirNoPasso(4);
    expect(titulo(tela)).toBe('Detalhes e revisão');

    await tela.enviar();
    const pedido = tela.chamada('/partidas');
    expect(tela.botao('Criar partida').disabled).toBe(true);
    expect(pedido.request.body).toEqual({
      chave: expect.stringMatching(/^[0-9a-f-]{36}$/),
      modalidade: 'quadra',
      categoria: 'misto',
      nivel: { de: 'intermediario', ate: 'avancado' },
      formato: '6x6',
      jeitoDeJogar: 'posicoes',
      bloqueioContaToque: false,
      usaLibero: false,
      outrasRegras: '',
      data: '2026-12-24',
      hora: '20:00',
      duracaoMin: 120,
      local: { quadra: 'Arena Exemplo', endereco: '' },
      vagas: 12,
      minimo: 10,
      organizadorJoga: true,
      posicoes: ['ponteiro'],
      prazoParaFechar: { horasAntes: 24 },
      prazoParaDesistir: { horasAntes: 24 },
      preco: '',
      orientacoes: '',
      publica: true,
    } satisfies NovaPartida);

    pedido.flush(criada());
    await tela.pronta();
    expect(tela.router.url).toBe('/p/abcde23456');
  });

  it('depois de criada, o botão voltar não passa pelo formulário, e a próxima começa vazia', async () => {
    const tela = await abrir('/jogos');
    tela.chamada('/partidas').flush([]);
    await tela.router.navigateByUrl(ROTA);
    await tela.pronta();
    await preencherJogo(tela);
    await tela.enviar();
    await preencherQuando(tela);
    await tela.enviar();
    await tela.escolher('posicoes', 'Ponteiro');
    await tela.enviar();
    await tela.enviar();
    const primeira = tela.chamada('/partidas');
    const { chave } = primeira.request.body as NovaPartida;
    primeira.flush(criada());
    await tela.pronta();
    expect(tela.router.url).toBe('/p/abcde23456');

    TestBed.inject(Location).back();
    await tela.pronta();
    expect(tela.router.url).toBe('/jogos');

    await tela.router.navigateByUrl(ROTA);
    await tela.pronta();
    expect(tela.opcoes('modalidade', '[aria-pressed=true]')).toEqual([]);
    expect(localStorage.getItem('vk.pessoa.rascunho') ?? '').not.toContain(chave);
  });

  it('sem login, pede para entrar e depois volta para cá (RN-02)', async () => {
    localStorage.clear();
    const tela = await abrir(ROTA);

    expect(tela.router.url).toBe('/entrar');
    expect(localStorage.getItem('vk.acao')).toContain(ROTA);
  });

  describe('passo 1: o jogo', () => {
    it('o que depende da modalidade só aparece quando ela pede (RN-113, RN-115 e RN-116)', async () => {
      const tela = await abrir(ROTA);
      const marcada = (grupo: string) => tela.opcoes(grupo, '[aria-pressed=true]');
      expect(tela.campo('formato')).toBeNull();
      expect(tela.campo('jeitoDeJogar')).toBeNull();

      await tela.escolher('modalidade', 'Quadra');
      expect(tela.opcoes('formato')).toEqual(['6x6', '4x4']);
      expect(marcada('formato')).toEqual(['6x6']);
      expect(marcada('jeitoDeJogar')).toEqual([]);
      expect(marcada('bloqueioContaToque')).toEqual(['Não']);
      expect(tela.campo('usaLibero')).toBeNull();

      await tela.escolher('jeitoDeJogar', 'Levantador definido');
      expect(marcada('usaLibero')).toEqual(['Não']);

      await tela.escolher('modalidade', 'Areia');
      expect(tela.opcoes('formato')).toEqual(['2x2', '4x4', '5x5', '6x6']);
      expect(marcada('formato')).toEqual(['2x2']);
      expect(tela.campo('jeitoDeJogar')).toBeNull();
      expect(marcada('bloqueioContaToque')).toEqual(['Sim']);

      await tela.escolher('formato', '5x5');
      expect(marcada('jeitoDeJogar')).toEqual([]);

      await tela.escolher('modalidade', 'Futevôlei');
      expect(tela.opcoes('formato')).toEqual(['2x2', '4x4']);
      expect(tela.campo('jeitoDeJogar')).toBeNull();
      expect(tela.campo('bloqueioContaToque')).toBeNull();
    });

    it('tocar de novo na modalidade marcada não apaga o resto', async () => {
      const tela = await abrirNoPasso(2);
      await tela.router.navigateByUrl(ROTA);
      await tela.pronta();
      await tela.escolher('formato', '4x4');

      await tela.escolher('modalidade', 'Quadra');

      expect(tela.opcoes('formato', '[aria-pressed=true]')).toEqual(['4x4']);
      expect(tela.opcoes('jeitoDeJogar', '[aria-pressed=true]')).toEqual(['Posições definidas']);
    });

    it('continuar com algo faltando mostra o primeiro campo que falta, com o foco nele', async () => {
      const tela = await abrir(ROTA);

      await tela.enviar();
      expect(titulo(tela)).toBe('O jogo');
      expect(document.activeElement?.id).toBe('modalidade');
      expect(tela.elemento.querySelectorAll('vk-erro')).toHaveLength(1);
      expect(tela.campo('modalidade-erro').textContent).toContain('Escolha uma opção.');

      await tela.escolher('modalidade', 'Quadra');
      expect(tela.elemento.querySelector('vk-erro')).toBeNull();
      await tela.escolher('categoria', 'Misto');
      await tela.escolher('nivel', 'Livre');
      await tela.enviar();
      expect(document.activeElement?.id).toBe('jeitoDeJogar');
    });
  });

  describe('passo 2: quando e onde', () => {
    it.each([
      ['sem data', '', '20:00', 'Confira a data e a hora do jogo.'],
      ['no passado', '2026-12-19', '08:55', 'Esse horário já passou. Escolha outro.'],
    ])('%s, não avança', async (_nome, data, hora, mensagem) => {
      const tela = await abrirNoPasso(2);
      await tela.digitar('data', data);
      await tela.marcarHora('hora', hora);
      await tela.escolher('temQuadra', 'Não');

      await tela.enviar();

      expect(titulo(tela)).toBe('Quando e onde');
      expect(texto(tela)).toContain(mensagem);
      expect(document.activeElement?.id).toBe('data');
    });

    it('sem quadra, não pede o nome dela, e a partida fica com local a definir (RN-57)', async () => {
      const tela = await abrirNoPasso(2);
      await preencherQuando(tela);
      await tela.digitar('quadra', ' ');
      await tela.enviar();
      expect(texto(tela)).toContain('Escreva o nome da quadra.');

      await tela.escolher('temQuadra', 'Não');
      expect(tela.campo('quadra')).toBeNull();
      await tela.enviar();
      expect(titulo(tela)).toBe('Vagas e prazos');
    });

    it('outra duração, em minutos', async () => {
      const tela = await abrirNoPasso(2);
      await preencherQuando(tela);
      await tela.escolher('duracao', 'Outra');
      await tela.enviar();
      expect(texto(tela)).toContain('A duração vai de 30 minutos a 8 horas.');

      await tela.digitar('minutos', '150');
      await tela.enviar();
      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(localStorage.getItem('vk.pessoa.rascunho')).toContain('"duracaoMin":150');
    });

    const nomesDasOpcoes = (tela: TelaAberta, lista: string) =>
      [...tela.campo(lista).querySelectorAll('option')].map((opcao) => opcao.textContent!.trim());
    const deDoisDigitos = (quantos: number, passo = 1) =>
      Array.from({ length: quantos }, (_, i) => String(i * passo).padStart(2, '0'));

    it('a hora sai de duas listas, e não do relógio do celular, que corta com a fonte grande', async () => {
      const tela = await abrirNoPasso(2);

      expect(tela.elemento.querySelector('input[type=time]')).toBeNull();
      expect(nomesDasOpcoes(tela, 'hora')).toEqual(['--', ...deDoisDigitos(24)]);
      expect(nomesDasOpcoes(tela, 'hora-minutos')).toEqual(deDoisDigitos(12, 5));
      expect(tela.campo('hora').value).toBe('');
    });

    it('os minutos escolhidos antes da hora valem quando a hora chega', async () => {
      const tela = await abrirNoPasso(2);
      const escolher = async (lista: string, valor: string) => {
        tela.campo(lista).value = valor;
        tela.campo(lista).dispatchEvent(new Event('change'));
        await tela.pronta();
      };

      await escolher('hora-minutos', '30');
      expect(tela.campo('hora-minutos').value).toBe('30');
      await escolher('hora', '19');

      expect(localStorage.getItem('vk.pessoa.rascunho')).toContain('"hora":"19:30"');
    });
  });

  describe('passo 3: vagas e prazos', () => {
    const voltarAoJogo = async (tela: TelaAberta) => {
      await tela.router.navigateByUrl(`${ROTA}?passo=1`);
      await tela.pronta();
    };
    const avancar = async (tela: TelaAberta, vezes: number) => {
      for (let i = 0; i < vezes; i++) {
        await tela.enviar();
      }
    };

    it('mudar o formato atualiza as vagas e o mínimo', async () => {
      const tela = await abrirNoPasso(3);
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['12', '10']);

      await voltarAoJogo(tela);
      await tela.escolher('formato', '4x4');
      await avancar(tela, 2);
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['8', '6']);
    });

    it('mudar o formato não mexe no número que a pessoa escolheu', async () => {
      const tela = await abrirNoPasso(3);
      tela.elemento.querySelector<HTMLElement>('[aria-label="Aumentar total de vagas"]')!.click();
      await tela.pronta();
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['13', '11']);

      await voltarAoJogo(tela);
      await tela.escolher('formato', '4x4');
      await avancar(tela, 2);
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['13', '11']);
    });

    it('digitar acima do limite fica no limite, e não só com o primeiro número', async () => {
      const tela = await abrirNoPasso(3);

      await tela.digitar('vagas', '4');
      await tela.digitar('vagas', '45');
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['40', '38']);

      await tela.digitar('vagas', '46');
      expect(tela.campo('vagas').value).toBe('40');
    });

    it('digitar abaixo do limite espera o resto do número', async () => {
      const tela = await abrirNoPasso(3);

      await tela.digitar('vagas', '1');
      expect(tela.campo('vagas').value).toBe('1');
      await tela.digitar('vagas', '14');
      expect([tela.campo('vagas').value, tela.campo('minimo').value]).toEqual(['14', '12']);

      await tela.digitar('vagas', '');
      tela.campo('vagas').dispatchEvent(new Event('change'));
      expect(tela.campo('vagas').value).toBe('14');
    });

    it('o mínimo nunca passa das vagas', async () => {
      const tela = await abrirNoPasso(3);
      await tela.digitar('minimo', '12');
      await tela.digitar('vagas', '6');
      expect(tela.campo('minimo').value).toBe('6');
    });

    it('quem vai jogar marca a posição, e quem não vai não vê a pergunta (RN-109)', async () => {
      const tela = await abrirNoPasso(3);
      expect(tela.opcoes('posicoes')).toEqual([
        'Levantador',
        'Ponteiro',
        'Central',
        'Oposto',
        'Jogo em qualquer',
      ]);
      await tela.enviar();
      expect(texto(tela)).toContain('Marque sua posição, ou só "Jogo em qualquer".');

      await tela.escolher('organizadorJoga', 'Não');
      expect(tela.campo('posicoes')).toBeNull();
      await tela.enviar();
      expect(titulo(tela)).toBe('Detalhes e revisão');
    });

    it('a pergunta do prazo muda com a quadra (D-24)', async () => {
      const tela = await abrirNoPasso(3);
      expect(texto(tela)).toContain('Até quando você precisa decidir se mantém a quadra?');
      expect(texto(tela)).toContain(
        'Escolha um horário antes do limite para cancelar a quadra sem pagar.',
      );

      await tela.router.navigateByUrl(`${ROTA}?passo=2`);
      await tela.pronta();
      await tela.escolher('temQuadra', 'Não');
      await tela.enviar();
      expect(texto(tela)).toContain('Até quando você precisa saber se o time fecha?');
      expect(texto(tela)).toContain('Deixe tempo para reservar a quadra depois que o time fechar.');
    });

    it('as opções de prazo que já passaram ficam desligadas', async () => {
      const tela = await abrirNoPasso(2);
      await preencherQuando(tela);
      await tela.digitar('data', '2026-12-19');
      await tela.marcarHora('hora', '20:00');
      await tela.enviar();

      expect(tela.opcoes('prazoParaFechar', ':disabled')).toEqual(['12h', '24h', '48h']);
      expect(tela.opcoes('prazoParaFechar', '[aria-pressed=true]')).toEqual(['2h antes']);
    });

    it('em cima da hora, a pessoa escolhe o prazo (RN-59)', async () => {
      const tela = await abrirNoPasso(2);
      await preencherQuando(tela);
      await tela.digitar('data', '2026-12-19');
      await tela.marcarHora('hora', '10:30');
      await tela.enviar();
      await tela.escolher('posicoes', 'Central');

      await tela.enviar();
      expect(document.activeElement?.id).toBe('prazoParaFechar');
      expect(texto(tela)).toContain('Escolha uma opção.');

      for (const prazo of ['prazoParaFechar', 'prazoParaDesistir']) {
        await tela.escolher(prazo, 'Outro horário');
        await tela.digitar(`${prazo}-data`, '2026-12-19');
        await tela.marcarHora(`${prazo}-hora`, '10:30');
      }
      await tela.enviar();
      expect(texto(tela)).toContain('Esse prazo precisa ficar entre agora e o início do jogo.');

      await tela.marcarHora('prazoParaFechar-hora', '10:00');
      await tela.marcarHora('prazoParaDesistir-hora', '10:00');
      await tela.enviar();
      expect(titulo(tela)).toBe('Detalhes e revisão');
      expect(texto(tela)).toContain('Fechar o time até sáb, 19/12, às 10h');
    });
  });

  describe('passo 4: detalhes e revisão', () => {
    it('resume tudo, e Alterar volta ao passo', async () => {
      const tela = await abrirNoPasso(4);

      expect(texto(tela)).toContain('Vôlei de quadra, 6x6');
      expect(texto(tela)).toContain('Misto, intermediário a avançado');
      expect(texto(tela)).toContain('Posições definidas. Bloqueio não conta toque. Sem líbero.');
      expect(texto(tela)).toContain('qui, 24/12, 20h às 22h');
      expect(texto(tela)).toContain('Arena Exemplo');
      expect(texto(tela)).toContain('12 vagas, mínimo de 10. Você joga.');
      expect(texto(tela)).toContain('Fechar o time até qua, 23/12, às 20h');

      tela.elemento.querySelector<HTMLElement>('[aria-label="Alterar quando e onde"]')!.click();
      await tela.pronta();
      expect(titulo(tela)).toBe('Quando e onde');
      expect(tela.campo('quadra').value).toBe('Arena Exemplo');
    });

    it('mudar a modalidade tira da partida o que não existe mais', async () => {
      const tela = await abrirNoPasso(4);
      await tela.router.navigateByUrl(`${ROTA}?passo=1`);
      await tela.pronta();
      await tela.escolher('modalidade', 'Futevôlei');
      await tela.enviar();
      await tela.enviar();
      await tela.enviar();
      await tela.enviar();

      expect(tela.chamada('/partidas').request.body).toMatchObject({
        modalidade: 'futevolei',
        formato: '2x2',
        jeitoDeJogar: null,
        bloqueioContaToque: null,
        usaLibero: null,
        posicoes: [],
        vagas: 4,
        minimo: 4,
      });
    });

    it('o erro da API leva ao passo do campo, sem perder o resto', async () => {
      const tela = await abrirNoPasso(4);
      await tela.digitar('preco', '25');
      await tela.enviar();

      await tela.recusar('/partidas', 'DATA_LONGE', 'Escolha uma data em até 1 ano.');

      expect(titulo(tela)).toBe('Quando e onde');
      expect(texto(tela)).toContain('Escolha uma data em até 1 ano.');
      expect(document.activeElement?.id).toBe('data');
      await tela.digitar('data', '2026-12-23');
      await tela.enviar();
      expect(texto(tela)).not.toContain('Escolha uma data em até 1 ano.');
      await tela.enviar();
      expect(tela.campo('preco').value).toBe('25');
    });

    it('o prazo que venceu enquanto a pessoa revisava volta ao passo 3, já com outra sugestão', async () => {
      const tela = await abrirNoPasso(4);
      vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
      await tela.enviar();

      await tela.recusar('/partidas', 'PRAZO_PARA_FECHAR_INVALIDO', 'Esse prazo precisa ficar.');

      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(texto(tela)).toContain('Esse prazo precisa ficar.');
      expect(tela.opcoes('prazoParaFechar', '[aria-pressed=true]')).toEqual(['2h antes']);
    });

    it('sem conexão, tocar de novo manda a mesma chave', async () => {
      const tela = await abrirNoPasso(4);
      await tela.enviar();
      const primeira = tela.chamada('/partidas');
      primeira.error(new ProgressEvent('error'));
      await tela.pronta();
      expect(texto(tela)).toContain('Sem conexão. Tente de novo.');

      await tela.enviar();
      const segunda = tela.chamada('/partidas');
      expect(segunda.request.body).toEqual(primeira.request.body);
    });
  });

  describe('outra partida no mesmo horário (RN-35, RN-37 e RN-60)', () => {
    const HORARIO = '/meu-horario?data=2026-12-24&hora=20:00&duracaoMin=120';
    const JA_JOGA = 'Você já está confirmado em Vôlei de areia, qui, 24/12, às 19h, nesse horário.';
    const SAI = 'Ao criar, você sai de: Vôlei de areia, qui, 24/12, às 19h (convite)';
    const jogar = (tela: TelaAberta) => [
      tela.opcoes('organizadorJoga', '[aria-pressed=true]'),
      tela.opcoes('organizadorJoga', ':disabled'),
    ];
    async function responder(tela: TelaAberta, horario: Partial<MeuHorario>): Promise<void> {
      tela.chamada(HORARIO).flush({ outroJogo: null, vaiSairDe: [], ...horario });
      await tela.pronta();
    }
    const CONVITE = { vaiSairDe: [outroJogoDeTeste({ situacao: 'convidado' })] };

    it('quem já joga em outra cria sem jogar, e vê por quê', async () => {
      const tela = await abrirNoPasso(3);
      expect(jogar(tela)).toEqual([['Sim'], []]);

      await responder(tela, { outroJogo: outroJogoDeTeste() });
      expect(jogar(tela)).toEqual([['Não'], ['Sim']]);
      expect(tela.campo('posicoes')).toBeNull();
      expect(texto(tela)).toContain(JA_JOGA);
      const link = tela.link('Vôlei de areia, qui, 24/12, às 19h');
      expect(link.getAttribute('href')).toBe('/p/areia22222');

      await tela.enviar();
      expect(titulo(tela)).toBe('Detalhes e revisão');
      await responder(tela, { outroJogo: outroJogoDeTeste() });
      expect(texto(tela)).toContain(JA_JOGA);
      expect(texto(tela)).toContain('Você não joga.');
      await tela.enviar();
      const { body } = tela.chamada('/partidas').request;
      expect(body).toMatchObject({ organizadorJoga: false, posicoes: [] });
    });

    it('quem vai sair de outra sabe antes de criar, e só se for jogar', async () => {
      const tela = await abrirNoPasso(3);
      await responder(tela, CONVITE);
      expect(textoDe(tela.elemento)).toContain(SAI);
      await tela.escolher('organizadorJoga', 'Não');
      expect(texto(tela)).not.toContain('você sai de');
      await tela.escolher('organizadorJoga', 'Sim');
      await tela.escolher('posicoes', 'Ponteiro');

      await tela.enviar();
      await responder(tela, CONVITE);
      expect(titulo(tela)).toBe('Detalhes e revisão');
      expect(textoDe(tela.elemento)).toContain(SAI);
      await tela.enviar();
      expect(tela.chamada('/partidas').request.body).toMatchObject({ organizadorJoga: true });
    });

    it('mudar o horário esquece a resposta do horário antigo', async () => {
      const tela = await abrirNoPasso(3);
      await responder(tela, { outroJogo: outroJogoDeTeste() });
      tela.botao('Voltar').click();
      await tela.pronta();
      await tela.marcarHora('hora', '10:00');
      await tela.enviar();

      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(jogar(tela)).toEqual([['Sim'], []]);
      expect(texto(tela)).not.toContain('Você já está confirmado');
      tela.chamada('/meu-horario?data=2026-12-24&hora=10:00&duracaoMin=120');
    });

    it('a resposta que chega depois de mudar o horário não vale', async () => {
      const tela = await abrirNoPasso(3);
      const antiga = tela.chamada(HORARIO);
      tela.botao('Voltar').click();
      await tela.pronta();
      await tela.marcarHora('hora', '10:00');
      await tela.enviar();
      tela
        .chamada('/meu-horario?data=2026-12-24&hora=10:00&duracaoMin=120')
        .flush({ outroJogo: null, ...CONVITE });
      antiga.flush({ outroJogo: outroJogoDeTeste(), vaiSairDe: [] });
      await tela.pronta();
      expect(jogar(tela)).toEqual([['Sim'], []]);
      expect(textoDe(tela.elemento)).toContain(SAI);
    });

    it('sem conexão para conferir, a criação segue, e a API decide', async () => {
      const tela = await abrirNoPasso(3);
      tela.chamada(HORARIO).error(new ProgressEvent('error'));
      await tela.pronta();
      expect(jogar(tela)).toEqual([['Sim'], []]);
      expect(tela.elemento.querySelector('[role=alert]')).toBeNull();
      await tela.escolher('posicoes', 'Ponteiro');
      await tela.enviar();
      tela.chamada(HORARIO).error(new ProgressEvent('error'));
      await tela.pronta();

      await tela.enviar();
      const mensagem = 'Você já está confirmado em outra partida nesse horário.';
      await tela.recusar('/partidas', 'JA_JOGA_NO_HORARIO', mensagem);
      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(texto(tela)).toContain(mensagem);
      expect(document.activeElement?.id).toBe('organizadorJoga');

      await responder(tela, { outroJogo: outroJogoDeTeste() });
      expect(texto(tela)).not.toContain(mensagem);
      expect(texto(tela)).toContain(JA_JOGA);
    });
  });

  it('se algo rola a página depois do erro, o campo com erro volta para a tela', async () => {
    const tela = await abrirNoPasso(4);
    await tela.enviar();
    await tela.recusar('/partidas', 'PRAZO_PARA_DESISTIR_INVALIDO', 'Esse prazo precisa ficar.');
    const naTela = vi.fn();
    tela.campo('prazoParaDesistir').scrollIntoView = naTela;

    const fim = new NavigationEnd(9, tela.router.url, tela.router.url);
    (tela.router.events as Subject<EventoDaRota>).next(new Scroll(fim, null, null));

    // O roteador avisa antes de rolar: trazer o campo já agora seria desfeito por ele.
    expect(naTela).not.toHaveBeenCalled();
    await tela.pronta();
    expect(naTela).toHaveBeenCalledOnce();
  });

  it('se o primeiro envio já tinha criado a partida, conta que a mudança não entrou', async () => {
    const tela = await abrirNoPasso(4);
    await tela.enviar();
    tela.chamada('/partidas').error(new ProgressEvent('error'));
    await tela.pronta();
    await tela.digitar('preco', '25');
    await tela.enviar();

    tela.chamada('/partidas').flush(criada({ comOutrosDados: true }));
    await tela.pronta();

    expect(tela.router.url).toBe('/p/abcde23456');
    expect(titulo(tela)).toBe('Esta partida já tinha sido criada');
    expect(texto(tela)).toContain('o que você mudou depois não entrou');
    expect(texto(tela)).not.toContain('Partida criada!');
    expect(tela.link('Compartilhar')).toBeDefined();
  });

  describe('rascunho', () => {
    const VENCIDO = 'Esse prazo precisa ficar entre agora e o início do jogo.';

    async function reabrir(passo: number, agora: string): Promise<TelaAberta> {
      TestBed.resetTestingModule();
      vi.setSystemTime(new Date(agora));
      return abrir(`${ROTA}?passo=${passo}`);
    }

    /** Horas depois, sem passar das 24 horas do rascunho. */
    async function comJogoHoje(): Promise<void> {
      const tela = await abrirNoPasso(4);
      await tela.router.navigateByUrl(`${ROTA}?passo=2`);
      await tela.pronta();
      await tela.digitar('data', '2026-12-19');
    }

    it('com o horário do jogo já passado, abre no passo dele com a mensagem, e só anda no Continuar', async () => {
      await comJogoHoje();

      const tela = await reabrir(4, '2026-12-20T00:00:00Z');

      expect(titulo(tela)).toBe('Quando e onde');
      expect(tela.router.url).toBe(`${ROTA}?passo=2`);
      expect(texto(tela)).toContain('Esse horário já passou. Escolha outro.');
      expect(document.activeElement?.id).toBe('data');

      await tela.digitar('data', '2026-12-24');
      expect(titulo(tela)).toBe('Quando e onde');
      await tela.marcarHora('hora', '21:00');
      await tela.enviar();
      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(tela.opcoes('posicoes', '[aria-pressed=true]')).toEqual(['Ponteiro']);
    });

    it('com o prazo já vencido, abre no passo dele com a mensagem, e só anda no Continuar', async () => {
      const antes = await abrirNoPasso(3);
      await antes.escolher('posicoes', 'Ponteiro');
      await antes.escolher('prazoParaFechar', 'Outro horário');
      await antes.digitar('prazoParaFechar-data', '2026-12-19');
      await antes.marcarHora('prazoParaFechar-hora', '20:00');
      await antes.enviar();
      expect(titulo(antes)).toBe('Detalhes e revisão');

      const tela = await reabrir(4, '2026-12-20T00:00:00Z');

      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(texto(tela)).toContain(VENCIDO);
      expect(document.activeElement?.id).toBe('prazoParaFechar');
      await tela.escolher('prazoParaFechar', '24h');
      expect(titulo(tela)).toBe('Vagas e prazos');
      expect(texto(tela)).not.toContain(VENCIDO);
      await tela.enviar();
      expect(titulo(tela)).toBe('Detalhes e revisão');
    });

    it('vazio, abre no passo 1 sem mensagem, e preencher não pula de passo', async () => {
      const tela = await abrir(`${ROTA}?passo=4`);
      expect(tela.router.url).toBe(`${ROTA}?passo=1`);
      expect(tela.elemento.querySelector('vk-erro')).toBeNull();

      await preencherJogo(tela);

      expect(titulo(tela)).toBe('O jogo');
      await tela.enviar();
      expect(titulo(tela)).toBe('Quando e onde');
    });

    it('com algo vencido, o botão voltar do passo aberto não dá voltas', async () => {
      const tela = await abrir('/jogos');
      await tela.router.navigateByUrl(ROTA);
      await tela.pronta();
      await preencherJogo(tela);
      await tela.enviar();
      await preencherQuando(tela);
      await tela.digitar('data', '2026-12-19');
      await tela.enviar();
      await tela.escolher('posicoes', 'Ponteiro');
      await tela.enviar();
      expect(titulo(tela)).toBe('Detalhes e revisão');
      await tela.router.navigateByUrl('/jogos');
      await tela.pronta();
      vi.setSystemTime(new Date('2026-12-20T00:00:00Z'));

      TestBed.inject(Location).back();
      await tela.pronta();
      expect(tela.router.url).toBe(`${ROTA}?passo=2`);
      expect(texto(tela)).toContain('Esse horário já passou. Escolha outro.');

      tela.botao('Voltar').click();
      await tela.pronta();
      expect(titulo(tela)).toBe('O jogo');
      TestBed.inject(Location).back();
      await tela.pronta();
      expect(tela.router.url).toBe('/jogos');
    });

    it('recarregar a página mantém o passo e o que foi preenchido', async () => {
      await abrirNoPasso(3);
      TestBed.resetTestingModule();

      const tela = await abrir(`${ROTA}?passo=3`);

      expect(titulo(tela)).toBe('Vagas e prazos');
      await tela.escolher('posicoes', 'Oposto');
      await tela.enviar();
      expect(texto(tela)).toContain('Arena Exemplo');
    });

    it('o botão voltar do celular volta um passo', async () => {
      const tela = await abrirNoPasso(3);

      TestBed.inject(Location).back();
      await tela.pronta();

      expect(titulo(tela)).toBe('Quando e onde');
      expect(tela.campo('hora').value).toBe('20');
      expect(tela.campo('hora-minutos').value).toBe('00');
    });

    it('um horário de antes das listas, fora dos 5 em 5 minutos, continua como estava', async () => {
      await abrirNoPasso(3);
      const guardado = localStorage.getItem('vk.pessoa.rascunho')!;
      localStorage.setItem(
        'vk.pessoa.rascunho',
        guardado.replace('"hora":"20:00"', '"hora":"20:32"'),
      );
      TestBed.resetTestingModule();

      const tela = await abrir(`${ROTA}?passo=2`);

      expect(tela.campo('hora').value).toBe('20');
      expect(tela.campo('hora-minutos').value).toBe('32');
    });

    it('Cancelar apaga a partida pela metade e volta para a tela de antes', async () => {
      const tela = await abrir('/jogos');
      tela.chamada('/partidas').flush([]);
      await tela.router.navigateByUrl(ROTA);
      await tela.pronta();
      await preencherJogo(tela);
      await tela.enviar();
      await preencherQuando(tela);

      tela.botao('Cancelar').click();
      await tela.pronta();

      expect(tela.router.url).toBe('/jogos');
      expect(localStorage.getItem('vk.pessoa.rascunho')).toBeNull();
      await tela.router.navigateByUrl(ROTA);
      await tela.pronta();
      expect(titulo(tela)).toBe('O jogo');
      expect(tela.opcoes('modalidade', '[aria-pressed=true]')).toEqual([]);
    });

    it('Cancelar na partida aberta direto pelo endereço leva para Jogos', async () => {
      const tela = await abrir(ROTA);
      await preencherJogo(tela);

      tela.botao('Cancelar').click();
      await tela.pronta();

      expect(tela.router.url).toBe('/jogos');
      expect(localStorage.getItem('vk.pessoa.rascunho')).toBeNull();
    });

    it('não abre um passo antes de os anteriores estarem prontos', async () => {
      const tela = await abrir(`${ROTA}?passo=4`);

      expect(titulo(tela)).toBe('O jogo');
    });

    it('depois de 24 horas sem mexer, começa vazio', async () => {
      await abrirNoPasso(3);
      TestBed.resetTestingModule();
      vi.setSystemTime(new Date('2026-12-20T12:00:01Z'));

      const tela = await abrir(`${ROTA}?passo=3`);

      expect(titulo(tela)).toBe('O jogo');
      expect(tela.opcoes('modalidade', '[aria-pressed=true]')).toEqual([]);
    });
  });

  it.each(['/jogos', '/minhas-partidas'])('%s tem o botão Criar partida', async (rota) => {
    const tela = await abrir(rota);

    expect(tela.link('Criar partida').getAttribute('href')).toBe(ROTA);
  });
});
