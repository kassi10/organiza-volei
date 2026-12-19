import { booleanAttribute, Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LogoComponent } from '../logo/logo.component';

/** Uma tela fora das abas: cabeçalho com o logo e, se a tela pedir, a seta de voltar. */
@Component({
  selector: 'vk-tela',
  imports: [LogoComponent, RouterLink],
  template: `
    <header [class.alto]="alto()">
      @if (alto()) {
        <!-- A bola sobe em arco por cima da rede e cai no "a" do logo. -->
        <svg class="rede" viewBox="0 0 390 232" preserveAspectRatio="xMinYMin" aria-hidden="true">
          <path
            class="fio"
            d="M262 92V232M262 100H900M262 112H900M262 124H900M262 136H900M276 100V136M290 100V136M304 100V136M318 100V136M332 100V136M346 100V136M360 100V136M374 100V136M388 100V136M402 100V136M416 100V136M430 100V136M444 100V136M458 100V136M472 100V136M486 100V136M500 100V136M514 100V136M528 100V136M542 100V136M556 100V136M570 100V136M584 100V136M598 100V136M612 100V136M626 100V136"
          />
          <path class="arco" d="M392 78C336 22 222 18 164 138" />
        </svg>
      }
      @if (voltarPara(); as rota) {
        <a class="voltar" [routerLink]="rota" aria-label="Voltar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </a>
      } @else if (fecha()) {
        <button type="button" class="voltar" aria-label="Voltar" (click)="fechar()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      }
      <vk-logo />
    </header>

    <main><ng-content /></main>
  `,
  styleUrl: './tela.component.scss',
})
export class TelaComponent {
  private readonly router = inject(Router);

  /** Cabeçalho alto, com a rede e a bola. */
  readonly alto = input(false, { transform: booleanAttribute });
  /** A rota da seta de voltar. */
  readonly voltarPara = input<string>();
  /** A seta volta para a tela anterior, qualquer que seja. */
  readonly fecha = input(false, { transform: booleanAttribute });

  protected fechar(): void {
    if (history.length > 1) {
      history.back();
      return;
    }
    // A tela abriu numa aba nova. Se o navegador não deixar fechar a aba, sobra ir para o começo.
    window.close();
    void this.router.navigateByUrl('/jogos');
  }
}
