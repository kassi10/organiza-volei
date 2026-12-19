import { Component, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { FiltroDaLista, ResumoDaPartida } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { CartaoDaPartidaComponent } from '../../compartilhado/partida/cartao-da-partida.component';
import { ApiService } from '../../nucleo/api/api.service';
import { lerFiltro } from './filtros';
import { FiltrosComponent } from './filtros.component';
import { ListaAnteriorService } from './lista-anterior.service';

/** A lista de jogos de Chapecó, com e sem login (RN-02). Os filtros ficam no endereço (D-98). */
@Component({
  selector: 'vk-jogos',
  imports: [BotaoComponent, CartaoDaPartidaComponent, ErroComponent, FiltrosComponent, RouterLink],
  template: `
    <h1>Jogos</h1>
    <vk-filtros #filtros [filtro]="filtro()" (mudou)="filtrar($event)" />

    @if (busca.falha(); as falha) {
      <vk-erro>{{ falha.mensagem }}</vk-erro>
      <button vkBotao secundario type="button" (click)="busca.carregar()">Tentar de novo</button>
    } @else {
      <p class="leve" role="status">{{ resumo() }}</p>
      @for (jogo of busca.dados(); track jogo.codigo) {
        <vk-cartao-da-partida [class.esperando]="busca.carregando()" [partida]="jogo" />
      }
      @if (vazia() && temFiltro()) {
        <button vkBotao secundario type="button" (click)="filtros.limpar()">Limpar filtros</button>
      }
    }

    <div class="convite">
      <p>Organiza um jogo?</p>
      <a vkBotao secundario routerLink="/partidas/nova">Criar partida</a>
    </div>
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

    .leve {
      color: var(--vk-neutro);
    }

    .esperando {
      opacity: 0.5;
    }

    .convite {
      border-top: 1px solid var(--vk-linha);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 0.75rem;
      padding-top: 1.25rem;
    }
  `,
})
export class JogosPage {
  private readonly api = inject(ApiService);
  private readonly listaAnterior = inject(ListaAnteriorService);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly parametros = toSignal(this.rota.queryParams, { requireSync: true });
  protected readonly filtro = computed(() => lerFiltro(this.parametros()), {
    equal: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  });
  protected readonly busca = new Carregamento(
    () => this.buscar(this.filtro()),
    this.listaAnterior.ler(this.filtro()),
  );

  protected readonly temFiltro = computed(() => Object.keys(this.filtro()).length > 0);
  protected readonly vazia = computed(
    () => !this.busca.carregando() && this.busca.dados()?.length === 0,
  );
  protected readonly resumo = computed(() => {
    const jogos = this.busca.dados();
    if (!jogos || this.busca.carregando()) {
      return 'Carregando';
    }
    if (jogos.length === 0) {
      return this.temFiltro()
        ? 'Nenhum jogo com vaga para esses filtros.'
        : 'Ainda não há jogos marcados.';
    }
    return jogos.length === 1 ? '1 jogo' : `${jogos.length} jogos`;
  });

  constructor() {
    effect(() => {
      this.filtro();
      untracked(() => void this.busca.carregar());
    });
  }

  private async buscar(filtro: FiltroDaLista): Promise<ResumoDaPartida[]> {
    const jogos = await this.api.jogos(filtro);
    if (filtro === this.filtro()) {
      this.listaAnterior.guardar(filtro, jogos);
    }
    return jogos;
  }

  /** Sem empilhar no botão voltar, e sem rolar a tela debaixo do dedo de quem está escolhendo. */
  protected filtrar(filtro: FiltroDaLista): void {
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: filtro,
      replaceUrl: true,
      scroll: 'manual',
    });
  }
}
