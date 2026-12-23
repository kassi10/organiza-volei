import { Location } from '@angular/common';
import { booleanAttribute, Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaminhoService } from '../../nucleo/navegacao/caminho.service';
import { QuemSouComponent } from '../../nucleo/sessao/quem-sou.component';
import { LogoComponent } from '../logo/logo.component';
import { MenuComponent } from './menu.component';

/**
 * Uma tela fora das abas: cabeçalho com o logo, a seta de voltar se a tela pedir, e o menu de baixo,
 * que só fica de fora no login e nos textos legais.
 */
@Component({
  selector: 'vk-tela',
  imports: [LogoComponent, MenuComponent, QuemSouComponent, RouterLink],
  host: {
    '[class.com-menu]': '!semMenu()',
    // Enquanto o menu não foi medido, vale a altura de uma linha, do tela.component.scss.
    '[style.--vk-acima-do-menu.px]': 'semMenu() ? null : alturaDoMenu()',
  },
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
      @if (fecha() && caminho.temAnterior()) {
        <button type="button" class="voltar" aria-label="Voltar" (click)="location.back()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      } @else if (voltarPara(); as rota) {
        <a class="voltar" [routerLink]="rota" replaceUrl aria-label="Voltar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </a>
      } @else if (fecha()) {
        <button type="button" class="voltar" aria-label="Voltar" (click)="fecharAba()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      }
      <vk-logo />
      @if (!semMenu()) {
        <vk-quem-sou />
      }
    </header>

    <main><ng-content /></main>

    @if (!semMenu()) {
      <vk-menu (altura)="alturaDoMenu.set($event)" />
    }
  `,
  styleUrl: './tela.component.scss',
})
export class TelaComponent {
  private readonly router = inject(Router);
  protected readonly caminho = inject(CaminhoService);
  protected readonly location = inject(Location);

  /** Cabeçalho alto, com a rede e a bola. */
  readonly alto = input(false, { transform: booleanAttribute });
  /** Para onde a seta sobe. Abre no lugar desta tela, para o voltar não ficar dando voltas. */
  readonly voltarPara = input<string>();
  /** A seta volta para a tela anterior, qualquer que seja. Se não há, vale voltarPara. */
  readonly fecha = input(false, { transform: booleanAttribute });
  /** Sem o menu de baixo: no login, que ainda não deixa ir para as abas, e nos textos legais. */
  readonly semMenu = input(false, { transform: booleanAttribute });

  protected readonly alturaDoMenu = signal<number | null>(null);

  /** A tela abriu numa aba nova. Se o navegador não deixar fechar a aba, sobra ir para o começo. */
  protected fecharAba(): void {
    window.close();
    void this.router.navigateByUrl('/jogos');
  }
}
