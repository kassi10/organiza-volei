import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  type TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { routes } from '../app.routes';
import { AMBIENTE_DO_GOOGLE } from '../funcionalidades/entrar/pode-usar-google';
import { tokenInterceptor } from '../nucleo/sessao/token.interceptor';

export interface TelaAberta {
  router: Router;
  elemento: HTMLElement;
  /** Espera a tela terminar de se atualizar, ou a próxima terminar de abrir. */
  pronta(): Promise<void>;
  /** A chamada à API que está esperando resposta. */
  chamada(rota: string): TestRequest;
  semChamada(rota: string): void;
  /** Responde com o erro de uma regra. */
  recusar(rota: string, codigo: string, mensagem: string, status?: number): Promise<void>;
  botao(texto: string): HTMLButtonElement;
  link(texto: string): HTMLAnchorElement;
  campo(id: string): HTMLInputElement;
  digitar(id: string, texto: string): Promise<void>;
  enviar(): Promise<void>;
}

/** Abre o app numa rota, com a API de mentira. O Google fica desligado, a não ser que o teste peça. */
export async function abrir(
  rota: string,
  google = { clientId: '', userAgent: '', standalone: false },
): Promise<TelaAberta> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      provideHttpClient(withInterceptors([tokenInterceptor])),
      provideHttpClientTesting(),
      { provide: AMBIENTE_DO_GOOGLE, useValue: google },
    ],
  });
  const api = TestBed.inject(HttpTestingController);
  const harness = await RouterTestingHarness.create(rota);
  const elemento = harness.fixture.nativeElement as HTMLElement;
  const router = TestBed.inject(Router);
  // A resposta da API continua em promessas, que podem abrir outra tela.
  const pronta = async () => {
    do {
      await new Promise((seguir) => setTimeout(seguir));
      await harness.fixture.whenStable();
    } while (router.currentNavigation());
  };
  const chamada = (daRota: string) => api.expectOne(environment.apiUrl + daRota);
  const campo = (id: string) => elemento.querySelector<HTMLInputElement>(`#${id}`)!;
  await pronta();

  return {
    router,
    elemento,
    pronta,
    chamada,
    semChamada: (daRota) => api.expectNone(environment.apiUrl + daRota),
    async recusar(daRota, codigo, mensagem, status = 422) {
      chamada(daRota).flush({ codigo, mensagem }, { status, statusText: 'Recusado' });
      await pronta();
    },
    botao: (texto) => comTexto(elemento.querySelectorAll('button'), texto),
    link: (texto) => comTexto(elemento.querySelectorAll('a'), texto),
    campo,
    async digitar(id, texto) {
      campo(id).value = texto;
      campo(id).dispatchEvent(new Event('input'));
      await pronta();
    },
    async enviar() {
      elemento.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await pronta();
    },
  };
}

function comTexto<T extends HTMLElement>(elementos: NodeListOf<T>, texto: string): T {
  return [...elementos].find((elemento) => elemento.textContent?.trim() === texto)!;
}
