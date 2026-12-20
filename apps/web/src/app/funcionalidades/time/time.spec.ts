import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { PartidaDaApi, PessoaAchada, PessoaNaPartida } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { lugarDeTeste, partidaDeTeste } from '../../testes/partida-de-teste';
import { textoDe } from '../../testes/texto-de';

const PARTIDA = '/p/abcde23456';
const FIXOS = `${PARTIDA}/fixos`;
const ORGANIZADORES = `${PARTIDA}/organizadores`;
const API = '/partidas/abcde23456';
const PESSOAS = `${API}/pessoas`;

const pessoa = (dados: Partial<PessoaAchada> = {}): PessoaAchada => ({
  pessoa: 'bia',
  nome: 'Bia Lima',
  ultimoJogo: '2026-12-11T23:00:00.000Z',
  lugar: null,
  admin: false,
  eu: false,
  ...dados,
});
const BIA = pessoa();
const CAIO = pessoa({ pessoa: 'caio', nome: 'Caio Reis' });
const DUDA = pessoa({ pessoa: 'duda', nome: 'Duda Melo', ultimoJogo: null });
const naPartida = (dados: Partial<PessoaNaPartida> = {}): PessoaNaPartida => ({
  pessoa: 'bia',
  nome: 'Bia Lima',
  eu: false,
  ...dados,
});

describe('Fixos e co-organizadores', () => {
  let copiar: ReturnType<typeof vi.fn<(texto: string) => Promise<void>>>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T22:00:00Z') });
    copiar = vi.fn<(texto: string) => Promise<void>>().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: copiar },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  const texto = (tela: TelaAberta) => textoDe(tela.elemento);
  const caixa = (tela: TelaAberta, nome: string) =>
    tela.elemento.querySelector<HTMLInputElement>(`[aria-label="Marcar ${nome}"]`);
  const linhas = (tela: TelaAberta) =>
    [...tela.elemento.querySelectorAll('.pessoas li')].map(textoDe);

  async function abrirBusca(
    rota: string,
    achadas: PessoaAchada[],
    mudancas: Partial<PartidaDaApi> = {},
  ): Promise<TelaAberta> {
    const tela = await abrir(rota);
    tela.chamada(API).flush(partidaDeTeste(mudancas));
    await tela.pronta();
    const chamada = tela.chamada(PESSOAS);
    expect(chamada.request.body).toEqual({ busca: '' });
    chamada.flush(achadas);
    await tela.pronta();
    return tela;
  }

  async function marcar(tela: TelaAberta, nome: string): Promise<void> {
    caixa(tela, nome)!.click();
    await tela.pronta();
  }

  async function procurar(tela: TelaAberta, busca: string, achadas: PessoaAchada[]): Promise<void> {
    tela.campo('busca').value = busca;
    await tela.enviar();
    const chamada = tela.chamada(PESSOAS);
    expect(chamada.request.body).toEqual({ busca });
    chamada.flush(achadas);
    await tela.pronta();
  }

  describe('adicionar fixos (documento 04, seção 5.2)', () => {
    it('começa com quem jogou junto, e convida as pessoas marcadas', async () => {
      const tela = await abrirBusca(FIXOS, [BIA, CAIO]);
      expect(tela.elemento.querySelector('h1')!.textContent).toContain('Adicionar fixos');
      expect(texto(tela)).toContain('Pessoas das suas partidas');
      expect(linhas(tela)[0]).toBe('Bia Lima Último jogo juntos: sex, 11/12');
      expect(tela.botao('Convidar (0)').disabled).toBe(true);

      await marcar(tela, 'Bia Lima');
      await marcar(tela, 'Caio Reis');
      tela.botao('Convidar (2)').click();
      tela.botao('Convidar (2)').click();
      const chamada = tela.chamada(`${API}/convites`);
      expect(chamada.request.method).toBe('POST');
      expect(chamada.request.body).toEqual({ pessoas: ['bia', 'caio'] });
      chamada.flush(partidaDeTeste());
      await tela.pronta();
      expect(tela.router.url).toBe(PARTIDA);
    });

    it('voltar depois de convidar não passa de novo pela busca', async () => {
      const tela = await abrir('/termos');
      await tela.router.navigateByUrl(PARTIDA);
      await tela.pronta();
      tela.chamada(API).flush(partidaDeTeste());
      await tela.pronta();
      tela.link('Adicionar fixos').click();
      await tela.pronta();
      tela.chamada(API).flush(partidaDeTeste());
      await tela.pronta();
      tela.chamada(PESSOAS).flush([BIA]);
      await tela.pronta();
      await marcar(tela, 'Bia Lima');
      tela.botao('Convidar (1)').click();
      tela.chamada(`${API}/convites`).flush(partidaDeTeste());
      await tela.pronta();
      expect(tela.router.url).toBe(PARTIDA);

      TestBed.inject(Location).back();
      await tela.pronta();
      expect(tela.router.url).toBe('/termos');
    });

    it('espera a pessoa parar de digitar, e a resposta atrasada não cobre a nova', async () => {
      const tela = await abrirBusca(FIXOS, [BIA]);
      await tela.digitar('busca', 'ca');
      await tela.digitar('busca', 'cai');
      tela.semChamada(PESSOAS);
      await new Promise((seguir) => setTimeout(seguir, 450));
      const atrasada = tela.chamada(PESSOAS);
      expect(atrasada.request.body).toEqual({ busca: 'cai' });

      await procurar(tela, 'duda', [DUDA]);
      atrasada.flush([CAIO]);
      await tela.pronta();
      expect(linhas(tela)).toEqual(['Duda Melo']);
      expect(texto(tela)).toContain('1 pessoa encontrada');
    });

    it('quem foi marcado continua marcado na busca seguinte', async () => {
      const tela = await abrirBusca(FIXOS, [BIA, CAIO]);
      await marcar(tela, 'Bia Lima');
      await procurar(tela, '(49) 98888-0004', [DUDA]);
      expect(texto(tela)).toContain('Já marcadas');
      await marcar(tela, 'Duda Melo');
      expect(tela.botao('Convidar (2)')).toBeDefined();
      await marcar(tela, 'Bia Lima');
      expect(tela.botao('Convidar (1)')).toBeDefined();
      expect(texto(tela)).not.toContain('Já marcadas');
    });

    it('marca até o número de vagas (RN-25)', async () => {
      const tela = await abrirBusca(FIXOS, [BIA, CAIO], { vagasRestantes: 1 });
      expect(texto(tela)).toContain('Há 1 vaga.');
      await marcar(tela, 'Bia Lima');
      expect(caixa(tela, 'Caio Reis')!.disabled).toBe(true);
      expect(caixa(tela, 'Bia Lima')!.disabled).toBe(false);
    });

    it('quem já está na partida aparece com a situação, sem marcar', async () => {
      const tela = await abrirBusca(FIXOS, [
        pessoa({ lugar: 'confirmado' }),
        pessoa({ pessoa: 'caio', nome: 'Caio', lugar: 'convidado' }),
        pessoa({ pessoa: 'duda', nome: 'Duda', lugar: 'pendente' }),
        pessoa({ pessoa: 'eva', nome: 'Eva', lugar: 'espera' }),
        pessoa({ pessoa: 'ana', nome: 'Ana', admin: true, eu: true, ultimoJogo: null }),
      ]);
      expect(linhas(tela)).toEqual([
        'Bia Lima Já está na partida',
        'Caio Já foi chamado',
        'Duda Pediu para participar',
        'Eva Na lista de espera',
        'Ana (você)',
      ]);
      expect(tela.elemento.querySelectorAll('.pessoas input')).toHaveLength(1);
    });

    it('sem ninguém, explica e copia o link da partida', async () => {
      const tela = await abrirBusca(FIXOS, []);
      expect(texto(tela)).toContain('Quem entrar numa partida com você vai aparecer aqui.');
      await procurar(tela, 'zeca', []);
      expect(texto(tela)).toContain('Ninguém encontrado');
      expect(texto(tela)).toContain('peça para ela se cadastrar pelo link da partida');

      tela.botao('Copiar link').click();
      await tela.pronta();
      expect(copiar).toHaveBeenCalledWith(`${location.origin}${PARTIDA}`);
      expect(texto(tela)).toContain('Link copiado');
    });

    it('se a vaga acabou no caminho, mostra o erro e as vagas de agora', async () => {
      const tela = await abrirBusca(FIXOS, [BIA, CAIO]);
      await marcar(tela, 'Bia Lima');
      await marcar(tela, 'Caio Reis');
      tela.botao('Convidar (2)').click();
      const mensagem = 'Não há vaga para todas as pessoas escolhidas.';
      await tela.recusar(`${API}/convites`, 'SEM_VAGA', mensagem);
      tela.chamada(API).flush(partidaDeTeste({ vagasRestantes: 1 }));
      tela.chamada(PESSOAS).flush([pessoa({ lugar: 'pendente' }), CAIO]);
      await tela.pronta();

      expect(textoDe(tela.elemento.querySelector('.pe')!)).toBe(`${mensagem} Convidar (1)`);
      expect(texto(tela)).toContain('Há 1 vaga.');
    });

    it('tocar em buscar depois da pausa não gasta outra busca de telefone (D-106)', async () => {
      const tela = await abrirBusca(FIXOS, [BIA]);
      await procurar(tela, '(49) 98888-0004', [DUDA]);
      await tela.enviar();
      tela.semChamada(PESSOAS);

      await procurar(tela, '(49) 98888-0005', []);
      await procurar(tela, '(49) 98888-0004', [DUDA]);
    });

    it('a falha da busca deixa tentar de novo, e não apaga as marcadas', async () => {
      const tela = await abrirBusca(FIXOS, [BIA]);
      await marcar(tela, 'Bia Lima');
      tela.campo('busca').value = '(49) 98888-0004';
      await tela.enviar();
      const mensagem = 'Você procurou muitos telefones. Tente de novo em uma hora.';
      await tela.recusar(PESSOAS, 'MUITAS_BUSCAS', mensagem, 429);
      expect(texto(tela)).toContain(mensagem);
      expect(tela.botao('Convidar (1)')).toBeDefined();
      tela.botao('Tentar de novo').click();
      tela.chamada(PESSOAS).flush([DUDA]);
      await tela.pronta();
      expect(linhas(tela)).toEqual(['Duda Melo', 'Bia Lima Último jogo juntos: sex, 11/12']);
    });
  });

  describe('adicionar co-organizador (RN-22)', () => {
    it('adiciona uma pessoa por vez', async () => {
      const tela = await abrirBusca(ORGANIZADORES, [BIA, pessoa({ ...CAIO, admin: true })]);
      expect(tela.elemento.querySelector('h1')!.textContent).toContain('Adicionar co-organizador');
      expect(linhas(tela)).toEqual([
        'Bia Lima Último jogo juntos: sex, 11/12 Adicionar',
        'Caio Reis Já organiza',
      ]);
      tela.elemento.querySelector<HTMLElement>('[aria-label="Adicionar Bia Lima"]')!.click();
      const chamada = tela.chamada(`${API}/organizadores`);
      expect(chamada.request.method).toBe('POST');
      expect(chamada.request.body).toEqual({ pessoa: 'bia' });
      chamada.flush(partidaDeTeste());
      await tela.pronta();
      expect(tela.router.url).toBe(PARTIDA);
    });

    it('o erro fica no pé da tela, à vista em qualquer ponto da lista', async () => {
      const tela = await abrirBusca(ORGANIZADORES, [BIA]);
      expect(tela.elemento.querySelector('.pe')).toBeNull();
      tela.elemento.querySelector<HTMLElement>('[aria-label="Adicionar Bia Lima"]')!.click();
      tela.chamada(`${API}/organizadores`).error(new ProgressEvent('error'));
      await tela.pronta();
      expect(textoDe(tela.elemento.querySelector('.pe')!)).toBe('Sem conexão. Tente de novo.');
    });
  });

  const CINCO = Array.from({ length: 5 }, (_, i) => naPartida({ pessoa: `p${i}` }));
  it.each<[string, string, Partial<PartidaDaApi>, string]>([
    ['sem vaga', FIXOS, { vagasRestantes: 0 }, 'Não há vaga para convidar mais ninguém.'],
    ['quem não organiza', FIXOS, { souAdmin: false }, 'Só quem organiza a partida'],
    ['depois do começo', FIXOS, { inicio: '2026-12-19T22:00:00.000Z' }, 'Este jogo já começou.'],
    ['co-organizador', ORGANIZADORES, { souOrganizador: false }, 'Só quem criou a partida'],
    ['com 5', ORGANIZADORES, { coOrganizadores: CINCO }, 'Uma partida tem até 5'],
  ])('a busca não abre: %s', async (_nome, rota, mudancas, mensagem) => {
    const tela = await abrir(rota);
    tela.chamada(API).flush(partidaDeTeste(mudancas));
    await tela.pronta();
    expect(texto(tela)).toContain(mensagem);
    expect(tela.campo('busca')).toBeNull();
    tela.semChamada(PESSOAS);
    expect(tela.link('Ver a partida').getAttribute('href')).toBe(PARTIDA);
  });

  describe('na página da partida', () => {
    async function abrirPartida(mudancas: Partial<PartidaDaApi> = {}): Promise<TelaAberta> {
      const tela = await abrir(PARTIDA);
      tela.chamada(API).flush(partidaDeTeste(mudancas));
      await tela.pronta();
      return tela;
    }

    it('quem acabou de criar já pode chamar os fixos e quem ajuda (documento 04, 5.2)', async () => {
      const tela = await abrir('/termos');
      const criada = { ...partidaDeTeste(), comOutrosDados: false };
      await tela.router.navigateByUrl(PARTIDA, { state: { criada } });
      await tela.pronta();
      const links = [...tela.elemento.querySelectorAll('.criada a')].map(textoDe);
      expect(links).toEqual([
        'Compartilhar no grupo',
        'Adicionar fixos',
        'Adicionar co-organizador',
      ]);
    });

    it('o admin vê os convites pendentes, e cancela um (RN-83)', async () => {
      const tela = await abrirPartida({
        vagasRestantes: 9,
        convidados: [naPartida(), naPartida({ pessoa: 'caio', nome: 'Caio Reis' })],
      });
      expect(texto(tela)).toContain('Convites pendentes (2)');
      tela.elemento
        .querySelector<HTMLElement>('[aria-label="Cancelar convite de Bia Lima"]')!
        .click();
      const chamada = tela.chamada(`${API}/convites/bia`);
      expect(chamada.request.method).toBe('DELETE');
      chamada.flush(partidaDeTeste({ vagasRestantes: 10, convidados: [naPartida(CAIO)] }));
      await tela.pronta();
      expect(texto(tela)).toContain('Convites pendentes (1)');
      expect(texto(tela)).not.toContain('Bia Lima');
    });

    it('sem conexão, o erro vem para a tela, longe do botão tocado', async () => {
      const convidados = Array.from({ length: 8 }, (_, i) =>
        naPartida({ pessoa: `p${i}`, nome: `Pessoa ${i}` }),
      );
      const tela = await abrirPartida({ convidados });
      const rolou = vi.spyOn(Element.prototype, 'scrollIntoView');
      const botao = '[aria-label="Cancelar convite de Pessoa 7"]';
      tela.elemento.querySelector<HTMLElement>(botao)!.click();
      tela.chamada(`${API}/convites/p7`).error(new ProgressEvent('error'));
      await tela.pronta();
      const erro = tela.elemento.querySelector('vk-organizacao vk-erro');
      expect(textoDe(erro!)).toBe('Sem conexão. Tente de novo.');
      expect(rolou.mock.contexts).toEqual([erro]);
      rolou.mockRestore();
    });

    it('cancelar o convite de quem acabou de confirmar mostra o que aconteceu', async () => {
      const tela = await abrirPartida({ convidados: [naPartida()] });
      tela.botao('Cancelar convite').click();
      const mensagem = 'Esta pessoa já confirmou a presença.';
      await tela.recusar(`${API}/convites/bia`, 'JA_CONFIRMOU', mensagem);
      tela.chamada(API).flush(partidaDeTeste());
      await tela.pronta();
      expect(texto(tela)).toContain(mensagem);
      expect(texto(tela)).not.toContain('Convites pendentes');
    });

    it('o organizador tira um co-organizador, depois de confirmar', async () => {
      const tela = await abrirPartida({ coOrganizadores: [naPartida()] });
      expect(texto(tela)).toContain('Organização Ana Souza Criou a partida Bia Lima');
      tela.botao('Remover').click();
      await tela.pronta();
      expect(texto(tela)).toContain('Remover Bia Lima da organização?');
      // O foco no grupo inteiro traz os botões para a tela.
      expect(document.activeElement?.textContent).toContain('a vaga dela continua');
      tela.botao('Voltar').click();
      await tela.pronta();
      expect(texto(tela)).not.toContain('da organização?');

      tela.botao('Remover').click();
      await tela.pronta();
      tela.botao('Remover').click();
      const chamada = tela.chamada(`${API}/organizadores/bia`);
      expect(chamada.request.method).toBe('DELETE');
      chamada.flush(partidaDeTeste());
      await tela.pronta();
      expect(texto(tela)).not.toContain('Bia Lima');
    });

    it('o co-organizador só pode tirar a si mesmo (D-109)', async () => {
      const tela = await abrirPartida({
        souOrganizador: false,
        minha: lugarDeTeste(),
        coOrganizadores: [
          naPartida({ eu: true }),
          naPartida({ pessoa: 'caio', nome: 'Caio Reis' }),
        ],
      });
      expect(tela.botao('Remover')).toBeUndefined();
      expect(tela.link('Adicionar fixos')).toBeDefined();
      expect(tela.link('Adicionar co-organizador')).toBeUndefined();

      tela.botao('Sair da organização').click();
      await tela.pronta();
      expect(texto(tela)).toContain('Sair da organização?');
      tela.botao('Sair').click();
      tela.chamada(`${API}/organizadores/bia`).flush(
        partidaDeTeste({
          souAdmin: false,
          souOrganizador: false,
          convidados: null,
          coOrganizadores: null,
        }),
      );
      await tela.pronta();
      expect(texto(tela)).not.toContain('Criou a partida');
      expect(texto(tela)).toContain('Sua vaga está confirmada');
    });

    it.each<[string, Partial<PartidaDaApi>, string[]]>([
      ['com vaga', {}, ['fixos', 'organizadores']],
      ['lotada', { vagasRestantes: 0 }, ['organizadores']],
      ['com 5 co-organizadores', { coOrganizadores: CINCO }, ['fixos']],
      ['depois do começo', { inicio: '2026-12-19T22:00:00.000Z' }, []],
      ['para quem não organiza', { souAdmin: false, souOrganizador: false }, []],
    ])('os botões de adicionar, %s', async (_nome, mudancas, esperadas) => {
      const tela = await abrirPartida(mudancas);
      const links = [...tela.elemento.querySelectorAll('a')].map((a) => a.getAttribute('href'));
      const telas = ['fixos', 'organizadores'].filter((uma) => links.includes(`${PARTIDA}/${uma}`));
      expect(telas).toEqual(esperadas);
    });
  });
});
