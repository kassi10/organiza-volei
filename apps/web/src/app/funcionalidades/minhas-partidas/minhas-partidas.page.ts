import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';

@Component({
  selector: 'vk-minhas-partidas',
  imports: [BotaoComponent, RouterLink],
  template: `
    <h1>Minhas partidas</h1>
    <p>Em breve: as partidas que você organiza ou joga</p>
    <a vkBotao routerLink="/partidas/nova">Criar partida</a>
  `,
})
export class MinhasPartidasPage {}
