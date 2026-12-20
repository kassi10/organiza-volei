import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import {
  type ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideEnvironmentInitializer,
  isDevMode,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  RouteReuseStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
} from '@angular/router';
import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { CaminhoService } from './nucleo/navegacao/caminho.service';
import { UmaPaginaPorEndereco } from './nucleo/navegacao/uma-pagina-por-endereco';
import { SessaoService } from './nucleo/sessao/sessao.service';
import { tokenInterceptor } from './nucleo/sessao/token.interceptor';

registerLocaleData(localePt, 'pt-BR');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    { provide: RouteReuseStrategy, useClass: UmaPaginaPorEndereco },
    provideEnvironmentInitializer(() => void inject(CaminhoService)),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    provideAppInitializer(() => {
      // Sem esperar: o app abre na hora, e sem internet a pessoa continua logada.
      inject(SessaoService)
        .iniciar()
        .catch(() => undefined);
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
