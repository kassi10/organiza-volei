import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';

@Component({
  selector: 'vk-jogos',
  imports: [BotaoComponent, RouterLink],
  template: `
    <h1>Jogos</h1>
    <p>Em breve: partidas com vaga em Chapecó</p>
    <a vkBotao routerLink="/partidas/nova">Criar partida</a>
  `,
})
export class JogosPage {}
