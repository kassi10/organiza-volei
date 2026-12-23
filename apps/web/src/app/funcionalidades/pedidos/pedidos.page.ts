import { Location } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  type OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, Scroll } from '@angular/router';
import type { MotivoDaRecusa, PedidosDaPartida } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { vagasParaNovos } from '../../compartilhado/partida/nomes';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { CaminhoService } from '../../nucleo/navegacao/caminho.service';
import { DetalheDoPedidoComponent } from './detalhe-do-pedido.component';
import { ListaDePedidosComponent } from './lista-de-pedidos.component';

/**
 * Os pedidos de uma partida, para quem organiza (documento 06). O detalhe abre aqui mesmo, em
 * ?pessoa=, e a pergunta antes de aprovar vários, em ?confirmar=. Assim o voltar do celular só sai
 * deles, e as marcações da lista continuam.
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
    <vk-tela fecha [voltarPara]="acima()">
      @if (busca.dados(); as dados) {
        @if (!noDetalhe()) {
          <vk-lista-de-pedidos
            [dados]="dados"
            [formulario]="formulario"
            [perguntando]="perguntando()"
            [(desmarcados)]="desmarcados"
            (abriu)="formulario.limpar()"
            (perguntar)="perguntar()"
            (desistir)="formulario.limpar(); voltarParaALista()"
            (aprovar)="aprovar($event)"
          />
        } @else if (escolhido(); as pedido) {
          <vk-detalhe-do-pedido
            [pedido]="pedido"
            [vagas]="vagasParaNovos(dados.partida)"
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
  private readonly caminho = inject(CaminhoService);
  private readonly injetor = inject(Injector);
  private readonly location = inject(Location);
  private readonly rotaAtiva = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tela = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Vêm do endereço: /p/abcde23456/pedidos?pessoa=id. */
  readonly codigo = input.required<string>();
  readonly pessoa = input<string>();
  readonly confirmar = input<string>();

  private respondeuAgora = false;

  protected readonly rotaDaPartida = computed(() => `/p/${this.codigo()}`);
  protected readonly rota = computed(() => `${this.rotaDaPartida()}/pedidos`);
  protected readonly busca = new Carregamento(() => this.api.pedidos(this.codigo()));
  protected readonly vagasParaNovos = vagasParaNovos;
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
  /** Recarregar a página perde as marcações, e aí a pergunta não vale mais. */
  private readonly perguntou = signal(false);
  protected readonly perguntando = computed(() => Boolean(this.confirmar()) && this.perguntou());
  protected readonly acima = computed(() => (this.pessoa() ? this.rota() : this.rotaDaPartida()));

  constructor() {
    // Ao voltar, o navegador devolve a rolagem de antes, que pode esconder o resultado.
    this.router.events.pipe(takeUntilDestroyed()).subscribe((evento) => {
      if (evento instanceof Scroll && this.respondeuAgora) {
        this.respondeuAgora = false;
        // O roteador só mexe na rolagem depois de avisar aqui.
        queueMicrotask(() => window.scrollTo(0, 0));
      }
    });
  }

  ngOnInit(): void {
    void this.busca.carregar();
  }

  protected perguntar(): void {
    this.formulario.limpar();
    this.perguntou.set(true);
    void this.router.navigate([], {
      relativeTo: this.rotaAtiva,
      queryParams: { confirmar: 'sim' },
    });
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
      this.perguntou.set(false);
      afterNextRender(() => this.focarNoTitulo(), { injector: this.injetor });
      this.respondeuAgora = this.voltarParaALista();
    });
  }

  /** Fecha o detalhe ou a pergunta. Diz se havia algum aberto. */
  protected voltarParaALista(): boolean {
    if (!this.pessoa() && !this.confirmar()) {
      return false;
    }
    if (this.caminho.temAnterior()) {
      this.location.back();
    } else {
      void this.router.navigate([], { relativeTo: this.rotaAtiva, replaceUrl: true });
    }
    return true;
  }

  /** O resultado de cada pedido vem logo abaixo do título. */
  private focarNoTitulo(): void {
    this.tela.querySelector('h1')?.focus();
  }
}
