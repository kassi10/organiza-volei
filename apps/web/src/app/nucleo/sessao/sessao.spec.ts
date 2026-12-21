import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../../environments/environment';
import { routes } from '../../app.routes';
import { ENDERECO, NavegadorDeTeste } from '../../testes/navegador-de-teste';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';
import { AcaoPendenteService } from './acao-pendente.service';
import { SessaoService } from './sessao.service';
import { tokenInterceptor } from './token.interceptor';

const EU = `${environment.apiUrl}/eu`;

describe('Sessão', () => {
  let http: HttpTestingController;
  let navegador: NavegadorDeTeste;

  beforeEach(() => {
    localStorage.clear();
    navegador = new NavegadorDeTeste().instalar();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const entrar = () =>
    TestBed.inject(SessaoService).entrar({
      situacao: 'dentro',
      token: 'token-da-ana',
      pessoa: pessoaDeTeste(),
    });

  describe('SessaoService', () => {
    it('entrar guarda o token, e o app continua logado quando abre de novo', async () => {
      localStorage.setItem('vk.token', '"token-da-ana"');
      const sessao = TestBed.inject(SessaoService);
      expect(sessao.logada()).toBe(true);
      expect(sessao.pessoa()).toBeNull();

      const inicio = sessao.iniciar();
      const pedido = http.expectOne(EU);
      expect(pedido.request.headers.get('Authorization')).toBe('Bearer token-da-ana');
      pedido.flush(pessoaDeTeste());
      await inicio;

      expect(sessao.pessoa()).toEqual(pessoaDeTeste());
    });

    it('sem token, não chama a API', async () => {
      await TestBed.inject(SessaoService).iniciar();

      http.expectNone(EU);
      expect(TestBed.inject(SessaoService).logada()).toBe(false);
    });

    it('resposta 401 encerra a sessão', async () => {
      entrar();
      const inicio = TestBed.inject(SessaoService).iniciar();

      http.expectOne(EU).flush(null, { status: 401, statusText: 'Unauthorized' });
      await expect(inicio).rejects.toBeDefined();

      expect(TestBed.inject(SessaoService).logada()).toBe(false);
      expect(TestBed.inject(SessaoService).pessoa()).toBeNull();
      expect(localStorage.getItem('vk.token')).toBeNull();
    });

    it.each([0, 500, 503])('falha de rede ou do servidor (%d) não encerra', async (status) => {
      entrar();
      const inicio = TestBed.inject(SessaoService).iniciar();

      http.expectOne(EU).flush(null, { status, statusText: 'Falhou' });
      await expect(inicio).rejects.toBeDefined();

      expect(TestBed.inject(SessaoService).logada()).toBe(true);
    });

    it('um 401 atrasado da sessão antiga não derruba a nova', async () => {
      entrar();
      const sessao = TestBed.inject(SessaoService);
      const inicio = sessao.iniciar();
      sessao.entrar({ situacao: 'dentro', token: 'token-novo', pessoa: pessoaDeTeste() });

      http.expectOne(EU).flush(null, { status: 401, statusText: 'Unauthorized' });
      await expect(inicio).rejects.toBeDefined();

      expect(sessao.logada()).toBe(true);
    });

    it('sair avisa a API com o token e apaga tudo mesmo se ela falhar', async () => {
      entrar();
      const sessao = TestBed.inject(SessaoService);

      const saida = sessao.sair();
      expect(sessao.logada()).toBe(false);
      expect(sessao.pessoa()).toBeNull();
      expect(localStorage.getItem('vk.token')).toBeNull();

      const pedido = http.expectOne(`${environment.apiUrl}/sair`);
      expect(pedido.request.headers.get('Authorization')).toBe('Bearer token-da-ana');
      pedido.flush(null, { status: 0, statusText: 'Sem rede' });
      await saida;
    });

    describe('os avisos neste aparelho (D-104)', () => {
      const API = environment.apiUrl;
      const passar = () => new Promise((seguir) => setTimeout(seguir));
      const inscrever = async () => {
        await passar();
        http.expectOne(`${API}/avisos/chave`).flush({ chave: 'chave' });
        await passar();
        http.expectOne(`${API}/avisos/inscricao`).flush(null);
        await passar();
      };

      it('sair apaga a inscrição no servidor e no aparelho, e só depois encerra a sessão', async () => {
        navegador.permissao = 'granted';
        entrar();
        await inscrever();
        expect(navegador.chave).toBe('chave');

        const saida = TestBed.inject(SessaoService).sair();
        expect(TestBed.inject(SessaoService).logada()).toBe(false);
        const apagar = http.expectOne(`${API}/avisos/inscricao`);
        expect(apagar.request.method).toBe('DELETE');
        expect(apagar.request.body).toEqual({ endereco: ENDERECO });
        expect(apagar.request.headers.get('Authorization')).toBe('Bearer token-da-ana');
        await passar();
        expect(navegador.chave).toBeNull();
        http.expectNone(`${API}/sair`);

        apagar.error(new ProgressEvent('error'));
        await passar();
        const fim = http.expectOne(`${API}/sair`);
        expect(fim.request.headers.get('Authorization')).toBe('Bearer token-da-ana');
        fim.flush(null);
        await saida;
      });

      it('se outra pessoa entra enquanto isso, a sessão dela não é encerrada', async () => {
        navegador.permissao = 'granted';
        entrar();
        await inscrever();
        const sessao = TestBed.inject(SessaoService);
        const saida = sessao.sair();
        sessao.entrar({ situacao: 'dentro', token: 'token-da-bia', pessoa: pessoaDeTeste() });

        http.expectOne(`${API}/avisos/inscricao`).flush(null);
        await passar();
        const fim = http.expectOne(`${API}/sair`);
        expect(fim.request.headers.get('Authorization')).toBe('Bearer token-da-ana');
        fim.flush(null);
        await saida;
      });

      it('com a permissão já dada, quem entra ou abre o app é inscrito sem pergunta', async () => {
        navegador.permissao = 'granted';
        localStorage.setItem('vk.token', '"token-da-ana"');

        const inicio = TestBed.inject(SessaoService).iniciar();
        http.expectOne(EU).flush(pessoaDeTeste());
        await inicio;
        await inscrever();
        expect(navegador.perguntas).toBe(0);
        expect(navegador.chave).toBe('chave');
      });

      it('sem a permissão, o app abre sem falar de avisos com a API', async () => {
        entrar();
        await passar();
        http.expectNone(`${API}/avisos/chave`);
      });
    });

    describe('o que a pessoa deixou pela metade neste aparelho', () => {
      const RASCUNHO = 'vk.pessoa.rascunho';
      const entrarComo = (id: string) =>
        TestBed.inject(SessaoService).entrar({
          situacao: 'dentro',
          token: `token-${id}`,
          pessoa: pessoaDeTeste({ id }),
        });

      beforeEach(() => {
        entrarComo('pessoa-1');
        localStorage.setItem(RASCUNHO, '{"orientacoes":"Pix da Ana"}');
      });

      it('some quando ela sai', async () => {
        const saida = TestBed.inject(SessaoService).sair();

        expect(localStorage.getItem(RASCUNHO)).toBeNull();
        http.expectOne(`${environment.apiUrl}/sair`).flush(null);
        await saida;
      });

      it('continua quando o login vence e ela mesma entra de novo', () => {
        TestBed.inject(SessaoService).esquecer();
        entrarComo('pessoa-1');

        expect(localStorage.getItem(RASCUNHO)).toContain('Pix da Ana');
      });

      it('some quando o login vence e outra pessoa entra', () => {
        TestBed.inject(SessaoService).esquecer();
        entrarComo('pessoa-2');

        expect(localStorage.getItem(RASCUNHO)).toBeNull();
      });
    });

    it('com o armazenamento do navegador bloqueado, o app abre sem login', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('bloqueado', 'SecurityError');
      });

      expect(TestBed.inject(SessaoService).logada()).toBe(false);
    });
  });

  it('o token vai só para a API do Voleka', () => {
    entrar();
    const cliente = TestBed.inject(HttpClient);
    const enderecos = [
      'https://exemplo.com/eu',
      `${environment.apiUrl}.exemplo.com/eu`,
      '/manifest.webmanifest',
    ];

    for (const endereco of enderecos) {
      cliente.get(endereco).subscribe();
      expect(http.expectOne(endereco).request.headers.has('Authorization')).toBe(false);
    }
  });

  describe('rotas com login', () => {
    it.each(['/perfil', '/minhas-partidas'])(
      'quem não está logado e abre %s vai para /entrar, e depois volta (RN-02)',
      async (rota) => {
        await RouterTestingHarness.create(rota);
        const router = TestBed.inject(Router);
        expect(router.url).toBe('/entrar');

        entrar();
        await TestBed.inject(AcaoPendenteService).continuar();
        expect(router.url).toBe(rota);
      },
    );

    it('Jogos abre sem login', async () => {
      await RouterTestingHarness.create('/jogos');

      expect(TestBed.inject(Router).url).toBe('/jogos');
    });

    it('se a sessão acaba com o Perfil aberto, a pessoa vai para /entrar', async () => {
      entrar();
      const tela = await RouterTestingHarness.create('/perfil');
      TestBed.inject(SessaoService)
        .iniciar()
        .catch(() => undefined);

      http.expectOne(EU).flush(null, { status: 401, statusText: 'Unauthorized' });
      await tela.fixture.whenStable();

      expect(TestBed.inject(Router).url).toBe('/entrar');
    });
  });

  describe('a ação continua sozinha (D-31)', () => {
    let navegar: ReturnType<typeof vi.fn>;
    let acoes: AcaoPendenteService;

    beforeEach(() => {
      const router = TestBed.inject(Router);
      navegar = vi.fn().mockResolvedValue(true);
      router.navigateByUrl = navegar as unknown as Router['navigateByUrl'];
      acoes = TestBed.inject(AcaoPendenteService);
    });

    const destino = () => String(navegar.mock.lastCall?.[0]);
    const estado = () => navegar.mock.lastCall?.[1].state;

    it('volta para a partida com a ação, uma vez só', async () => {
      acoes.guardar({ rota: '/partida/1', acao: 'pedir' });

      await acoes.continuar();
      expect(destino()).toBe('/partida/1');
      expect(estado()).toEqual({ acao: 'pedir' });

      await acoes.continuar();
      expect(destino()).toBe('/jogos');
      expect(estado()).toBeUndefined();
    });

    it('mantém os filtros do endereço, sem a ação: o link copiado não pode agir', async () => {
      acoes.guardar({ rota: '/jogos?dia=sabado', acao: 'pedir' });

      await acoes.continuar();

      expect(destino()).toBe('/jogos?dia=sabado');
    });

    it('uma ação guardada há mais de 1 hora é esquecida', async () => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-19T12:00:00Z') });
      acoes.guardar({ rota: '/partida/1', acao: 'pedir' });

      vi.setSystemTime(new Date('2026-12-19T13:00:01Z'));
      await acoes.continuar();

      expect(destino()).toBe('/jogos');
    });

    it.each(['https://outro.com', '//outro.com', '/\\outro.com', 'outro'])(
      'só aceita rota do próprio site: %s vira /jogos',
      async (rota) => {
        acoes.guardar({ rota });

        await acoes.continuar();

        expect(destino()).toBe('/jogos');
      },
    );
  });
});
