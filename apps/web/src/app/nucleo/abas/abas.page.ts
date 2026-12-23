import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LogoComponent } from '../../compartilhado/logo/logo.component';
import { QuemSouComponent } from '../sessao/quem-sou.component';
import { MenuComponent } from '../../compartilhado/tela/menu.component';

/** O esqueleto do app: cabeçalho com o logo e quem está logado, a tela aberta e as três abas (RN-102 e D-63). */
@Component({
  selector: 'vk-abas',
  imports: [LogoComponent, MenuComponent, QuemSouComponent, RouterOutlet],
  template: `
    <header>
      <vk-logo />
      <vk-quem-sou />
    </header>

    <main><router-outlet /></main>

    <vk-menu />
  `,
  styleUrl: './abas.page.scss',
})
export class AbasPage {}
