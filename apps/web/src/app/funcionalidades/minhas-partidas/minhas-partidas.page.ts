import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { CartaoDaPartidaComponent } from '../../compartilhado/partida/cartao-da-partida.component';
import { etiquetasDe } from '../../compartilhado/partida/nomes';
import { ApiService } from '../../nucleo/api/api.service';

@Component({
  selector: 'vk-minhas-partidas',
  imports: [BotaoComponent, CartaoDaPartidaComponent, ErroComponent, RouterLink],
  template: `
    <h1>Minhas partidas</h1>
    <a vkBotao routerLink="/partidas/nova">Criar partida</a>

    @if (busca.dados(); as partidas) {
      @if (partidas.proximas.length > 0) {
        <h2>Próximas</h2>
        @for (partida of partidas.proximas; track partida.codigo) {
          <vk-cartao-da-partida [partida]="partida" [etiquetas]="etiquetasDe(partida)" />
        }
      }
      @if (partidas.anteriores.length > 0) {
        <h2>Anteriores</h2>
        @for (partida of partidas.anteriores; track partida.codigo) {
          <vk-cartao-da-partida [partida]="partida" [etiquetas]="etiquetasDe(partida)" />
        }
      }
      @if (partidas.proximas.length + partidas.anteriores.length === 0) {
        <p>Você ainda não tem partidas. Crie uma e chame o pessoal pelo link.</p>
      }
    } @else if (busca.falha(); as falha) {
      <vk-erro>{{ falha.mensagem }}</vk-erro>
      <button vkBotao secundario type="button" (click)="busca.carregar()">Tentar de novo</button>
    } @else {
      <p role="status">Carregando</p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    h1,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1.0625rem;
      margin: 0.75rem 0 0;
    }

    p {
      color: var(--vk-neutro);
    }
  `,
})
export class MinhasPartidasPage {
  private readonly api = inject(ApiService);

  protected readonly etiquetasDe = etiquetasDe;
  protected readonly busca = new Carregamento(() => this.api.minhasPartidas());

  constructor() {
    void this.busca.carregar();
  }
}
