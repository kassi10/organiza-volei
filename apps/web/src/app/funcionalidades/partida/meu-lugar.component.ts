import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { MeuLugar, PartidaDaApi, Posicao } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarQuando, jaComecou } from '../../compartilhado/partida/horario';
import { nomeDasPosicoes } from '../../compartilhado/partida/nomes';
import { posicoesPossiveis } from '../../compartilhado/partida/posicoes';
import { FALTA_POSICAO, PosicoesComponent } from '../../compartilhado/partida/posicoes.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';
import { esperaVaga } from './pode-pedir';

/** O lugar de quem está vendo a partida, e o que dá para fazer com ele (documento 05, 5.2). */
@Component({
  selector: 'vk-meu-lugar',
  imports: [BotaoComponent, ErroComponent, FocoDirective, PosicoesComponent],
  template: `
    @if (!partida().souAdmin || podeSair()) {
      @switch (meu().situacao) {
        @case ('pendente') {
          <h2>Aguardando aprovação</h2>
          <p class="leve">Pedido enviado {{ quando() }}.</p>
        }
        @case ('espera') {
          <h2>Lista de espera: {{ meu().lugarNaEspera }}º lugar</h2>
          <p class="leve">A fila segue a ordem dos pedidos.</p>
        }
        @case ('confirmado') {
          <h2 class="confirmado" [vkFoco]="chegouAgora()">Sua vaga está confirmada</h2>
        }
        @case ('recusado') {
          <p>Você não pode pedir de novo nesta partida.</p>
        }
      }
    }

    @if (temPosicao()) {
      @if (mudando(); as novas) {
        <form novalidate (submit)="$event.preventDefault(); salvar(novas)">
          <vk-posicoes
            rotulo="Sua posição"
            [jogo]="partida()"
            [marcadas]="novas"
            [erro]="formulario.erroEm('posicoes')"
            (mudou)="mudando.set($event); formulario.limpar()"
          />
          <div class="lado-a-lado">
            <button
              vkBotao
              secundario
              type="button"
              [ocupado]="formulario.ocupado()"
              (click)="mudando.set(null); formulario.limpar()"
            >
              Cancelar
            </button>
            <button vkBotao type="button" [ocupado]="formulario.ocupado()" (click)="salvar(novas)">
              Salvar
            </button>
          </div>
        </form>
      } @else {
        <div class="posicao">
          <p>Sua posição: {{ nomeDasPosicoes(meu().posicoes) || 'a informar' }}</p>
          @if (!comecou()) {
            <button class="link" type="button" (click)="mudando.set(meu().posicoes)">
              Mudar posição
            </button>
          }
        </div>
      }
    }

    @if (formulario.erroEm('geral'); as mensagem) {
      <vk-erro>{{ mensagem }}</vk-erro>
    }
    @if (podeSair() && !mudando()) {
      <button vkBotao secundario type="button" [ocupado]="formulario.ocupado()" (click)="sair()">
        {{ meu().situacao === 'espera' ? 'Sair da lista' : 'Cancelar pedido' }}
      </button>
    }
  `,
  styleUrl: './meu-lugar.component.scss',
})
export class MeuLugarComponent {
  private readonly api = inject(ApiService);

  readonly partida = input.required<PartidaDaApi>();
  /** A pessoa acabou de confirmar: o leitor de tela lê o resultado. */
  readonly chegouAgora = input(false);

  readonly mudou = output<PartidaDaApi>();
  /** O que está na tela já não vale, com a mensagem da API: outra pessoa mexeu antes. */
  readonly envelheceu = output<string>();

  protected readonly formulario = new Formulario();
  /** As posições que a pessoa está escolhendo, ou null fora da troca. */
  protected readonly mudando = signal<Posicao[] | null>(null);

  protected readonly meu = computed<MeuLugar>(() => this.partida().minha!);
  protected readonly comecou = computed(() => jaComecou(this.partida()));
  protected readonly quando = computed(() => formatarQuando(this.meu().pedidoEm!));
  protected readonly temPosicao = computed(
    () => this.meu().situacao !== 'recusado' && posicoesPossiveis(this.partida()).length > 0,
  );
  protected readonly podeSair = computed(() => esperaVaga(this.meu()));

  protected readonly nomeDasPosicoes = nomeDasPosicoes;

  protected sair(): Promise<void> {
    return this.enviar(() => this.api.sairDaPartida(this.partida().codigo));
  }

  protected async salvar(posicoes: Posicao[]): Promise<void> {
    if (posicoes.length === 0) {
      this.formulario.mostrarErro('posicoes', FALTA_POSICAO);
      return;
    }
    await this.enviar(async () => {
      const partida = await this.api.mudarPosicao(this.partida().codigo, posicoes);
      this.mudando.set(null);
      return partida;
    });
  }

  private enviar(acao: () => Promise<PartidaDaApi>): Promise<void> {
    return this.formulario.enviar(async () => {
      try {
        this.mudou.emit(await acao());
      } catch (erro) {
        if (!codigoDe(erro)) {
          throw erro;
        }
        this.mudando.set(null);
        this.envelheceu.emit(mensagemDe(erro));
      }
    });
  }
}
