import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { inject, provideEnvironmentInitializer } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  RouteReuseStrategy,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { routes } from '../app.routes';
import { AMBIENTE_DO_GOOGLE } from '../funcionalidades/entrar/pode-usar-google';
import { CaminhoService } from '../nucleo/navegacao/caminho.service';
import { UmaPaginaPorEndereco } from '../nucleo/navegacao/uma-pagina-por-endereco';
import { tokenInterceptor } from '../nucleo/sessao/token.interceptor';

export interface TelaAberta {
  router: Router;
  elemento: HTMLElement;
  /** Espera a tela terminar de se atualizar, ou a próxima terminar de abrir. */
  pronta(): Promise<void>;
  /** A chamada à API que está esperando resposta. */
  chamada(rota: string): TestRequest;
  /** Todas as que esperam resposta, até as de telas que já fecharam. */
  chamadas(rota: string): TestRequest[];
  semChamada(rota: string): void;
  /** Responde com o erro de uma regra. */
  recusar(rota: string, codigo: string, mensagem: string, status?: number): Promise<void>;
  botao(texto: string): HTMLButtonElement;
  link(texto: string): HTMLAnchorElement;
  campo(id: string): HTMLInputElement;
  /** A seta do cabeçalho: um link quando sobe, um botão quando volta. */
  seta(): HTMLElement;
  digitar(id: string, texto: string): Promise<void>;
  /** Escolhe a hora e os minutos nas duas listas de um vk-hora. Vazio deixa a hora sem escolher. */
  marcarHora(id: string, hora: string): Promise<void>;
  enviar(): Promise<void>;
  /** Toca numa opção de um vk-escolha. */
  escolher(grupo: string, ...opcoes: string[]): Promise<void>;
  /** O nome das opções de um vk-escolha: todas, as marcadas ou as desligadas. */
  opcoes(grupo: string, quais?: '[aria-pressed=true]' | ':disabled'): string[];
}

/** Abre o app numa rota, com a API de mentira. O Google fica desligado, a não ser que o teste peça. */
export async function abrir(
  rota: string,
  google = { clientId: '', userAgent: '', standalone: false },
): Promise<TelaAberta> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      { provide: RouteReuseStrategy, useClass: UmaPaginaPorEndereco },
      provideEnvironmentInitializer(() => void inject(CaminhoService)),
      provideHttpClient(withInterceptors([tokenInterceptor])),
      provideHttpClientTesting(),
      { provide: AMBIENTE_DO_GOOGLE, useValue: google },
    ],
  });
  // O navegador dos testes não rola a página.
  Element.prototype.scrollIntoView ??= () => undefined;
  const api = TestBed.inject(HttpTestingController);
  const harness = await RouterTestingHarness.create(rota);
  const elemento = harness.fixture.nativeElement as HTMLElement;
  const router = TestBed.inject(Router);
  // No app, quem liga o botão voltar ao roteador é a primeira navegação.
  router.setUpLocationChangeListener();
  // A resposta da API continua em promessas, que podem abrir outra tela ou esperar o desenho dela.
  const pronta = async () => {
    for (let paradas = 0; paradas < 3; paradas++) {
      await new Promise((seguir) => setTimeout(seguir));
      await harness.fixture.whenStable();
      if (router.currentNavigation()) {
        paradas = 0;
      }
    }
  };
  const chamada = (daRota: string) => api.expectOne(environment.apiUrl + daRota);
  const campo = (id: string) => elemento.querySelector<HTMLInputElement>(`#${id}`)!;
  await pronta();

  return {
    router,
    elemento,
    pronta,
    chamada,
    chamadas: (daRota) => api.match(environment.apiUrl + daRota),
    semChamada: (daRota) => api.expectNone(environment.apiUrl + daRota),
    async recusar(daRota, codigo, mensagem, status = 422) {
      chamada(daRota).flush({ codigo, mensagem }, { status, statusText: 'Recusado' });
      await pronta();
    },
    botao: (texto) => comTexto(elemento.querySelectorAll('button'), texto),
    link: (texto) => comTexto(elemento.querySelectorAll('a'), texto),
    campo,
    seta: () => elemento.querySelector<HTMLElement>('[aria-label=Voltar]')!,
    async digitar(id, texto) {
      campo(id).value = texto;
      campo(id).dispatchEvent(new Event('input'));
      await pronta();
    },
    async marcarHora(id, hora) {
      const [horas = '', minutos = '00'] = hora.split(':');
      for (const [lista, valor] of [
        [id, horas],
        [`${id}-minutos`, minutos],
      ] as const) {
        campo(lista).value = valor;
        campo(lista).dispatchEvent(new Event('change'));
        await pronta();
      }
    },
    async enviar() {
      elemento.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await pronta();
    },
    async escolher(grupo, ...opcoes) {
      for (const opcao of opcoes) {
        comTexto(elemento.querySelectorAll<HTMLElement>(`#${grupo} button`), opcao).click();
        await pronta();
      }
    },
    opcoes: (grupo, quais = undefined) =>
      [...elemento.querySelectorAll(`#${grupo} button${quais ?? ''}`)].map((opcao) =>
        opcao.textContent!.trim(),
      ),
  };
}

function comTexto<T extends HTMLElement>(elementos: NodeListOf<T>, texto: string): T {
  return [...elementos].find((elemento) => elemento.textContent?.trim() === texto)!;
}
