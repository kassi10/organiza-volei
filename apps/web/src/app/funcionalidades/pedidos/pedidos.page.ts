import { Location } from '@angular/common';
import { Component, computed, inject, input, type OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { MotivoDaRecusa, PedidosDaPartida } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { DetalheDoPedidoComponent } from './detalhe-do-pedido.component';
import { ListaDePedidosComponent } from './lista-de-pedidos.component';

/**
 * Os pedidos de uma partida, para quem organiza (documento 06). O detalhe abre aqui mesmo, em
 * ?pessoa=, para as marcações da lista continuarem quando a pessoa volta.
 */
@Component({
  selector: 'vk-pedidos',
  imports: [
    BotaoComponent,
    DetalheDoPedidoComponent,
    ErroComponent,
    ListaDePedidosComponent,
    RouterLink,
    TelaComponent,
  ],
  template: `
    <vk-tela [fecha]="voltaUma()" [voltarPara]="voltaUma() ? undefined : acima()">
      @if (busca.dados(); as dados) {
        @if (!noDetalhe()) {
          <vk-lista-de-pedidos
            [dados]="dados"
            [formulario]="formulario"
            [(desmarcados)]="desmarcados"
            (abriu)="abriuNaLista.set(true); formulario.limpar()"
            (aprovar)="aprovar($event)"
          />
        } @else if (escolhido(); as pedido) {
          <vk-detalhe-do-pedido
            [pedido]="pedido"
            [vagas]="dados.partida.vagasRestantes"
            [formulario]="formulario"
            (aprovar)="aprovar([pedido.pessoa])"
            (recusar)="recusar(pedido.pessoa, $event)"
          />
        } @else {
          <h1>Pedido</h1>
          <p>Este pedido não espera mais resposta.</p>
          <a vkBotao secundario [routerLink]="rota()">Ver os pedidos</a>
        }
      } @else if (busca.falha(); as falha) {
        <h1>Pedidos</h1>
        <vk-erro>{{ falha.mensagem }}</vk-erro>
        @if (falha.codigo) {
          <a vkBotao secundario [routerLink]="rotaDaPartida()">Ver a partida</a>
        } @else {
          <button vkBotao secundario type="button" (click)="busca.carregar()">
            Tentar de novo
          </button>
        }
      } @else {
        <h1>Pedidos</h1>
        <p role="status">Carregando</p>
      }
    </vk-tela>
  `,
  styles: `
    vk-erro {
      margin-bottom: 1rem;
    }
  `,
})
export class PedidosPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly location = inject(Location);
  private readonly rotaAtiva = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /** Vêm do endereço: /p/abcde23456/pedidos?pessoa=id. */
  readonly codigo = input.required<string>();
  readonly pessoa = input<string>();

  /** Quem abriu pelo aviso não tem tela anterior no app. */
  private readonly veioDoApp = Boolean(this.router.currentNavigation()?.previousNavigation);
  protected readonly abriuNaLista = signal(false);

  protected readonly rotaDaPartida = computed(() => `/p/${this.codigo()}`);
  protected readonly rota = computed(() => `${this.rotaDaPartida()}/pedidos`);
  protected readonly busca = new Carregamento(() => this.api.pedidos(this.codigo()));
  protected readonly formulario = new Formulario();
  /** Todos vêm marcados (RN-62). Guardar os outros faz um pedido novo chegar marcado também. */
  protected readonly desmarcados = signal<ReadonlySet<string>>(new Set());

  /** Depois da resposta, a lista aparece na hora, antes de o endereço mudar. */
  protected readonly noDetalhe = computed(() => {
    const pessoa = this.pessoa();
    const respondida = this.busca.dados()?.respostas.some((uma) => uma.pessoa === pessoa);
    return Boolean(pessoa) && !respondida;
  });
  protected readonly escolhido = computed(() =>
    this.busca.dados()?.pedidos.find(({ pessoa }) => pessoa === this.pessoa()),
  );
  protected readonly voltaUma = computed(() =>
    this.pessoa() ? this.abriuNaLista() : this.veioDoApp,
  );
  protected readonly acima = computed(() => (this.pessoa() ? this.rota() : this.rotaDaPartida()));

  ngOnInit(): void {
    void this.busca.carregar();
  }

  protected aprovar(pessoas: string[]): Promise<void> {
    return this.responder(() => this.api.aprovarPedidos(this.codigo(), pessoas));
  }

  protected recusar(pessoa: string, motivo: MotivoDaRecusa | null): Promise<void> {
    return this.responder(() => this.api.recusarPedido(this.codigo(), { pessoa, motivo }));
  }

  private responder(acao: () => Promise<PedidosDaPartida>): Promise<void> {
    return this.formulario.enviar(async () => {
      this.busca.receber(await acao());
      this.fecharDetalhe();
    });
  }

  private fecharDetalhe(): void {
    if (!this.pessoa()) {
      return;
    }
    if (this.abriuNaLista()) {
      this.location.back();
      return;
    }
    void this.router.navigate([], { relativeTo: this.rotaAtiva, replaceUrl: true });
  }
}
