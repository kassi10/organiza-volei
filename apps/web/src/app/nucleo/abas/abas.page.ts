import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LogoComponent } from '../../compartilhado/logo/logo.component';
import { MenuComponent } from '../../compartilhado/tela/menu.component';

/** O esqueleto do app: cabeçalho com o logo, a tela aberta e as três abas (RN-102 e D-63). */
@Component({
  selector: 'vk-abas',
  imports: [LogoComponent, MenuComponent, RouterOutlet],
  template: `
    <header><vk-logo /></header>

    <main><router-outlet /></main>

    <vk-menu />
  `,
  styleUrl: './abas.page.scss',
})
export class AbasPage {}
