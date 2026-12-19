import { Component, computed, input, output, signal } from '@angular/core';
import type { MotivoDaRecusa, PedidoDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { EscolhaComponent, type Opcao } from '../../compartilhado/escolha/escolha.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { formatarTelefone } from '../../compartilhado/formatos';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarQuando } from '../../compartilhado/partida/horario';
import { nomeDasPosicoes } from '../../compartilhado/partida/nomes';
import { textoDosJogos } from './textos';

const MOTIVOS: readonly Opcao<MotivoDaRecusa | null>[] = [
  { valor: null, nome: 'Sem motivo' },
  { valor: 'time-fechado', nome: 'Time já fechado com o grupo' },
  { valor: 'nivel', nome: 'Nível diferente do esperado' },
  { valor: 'historico', nome: 'Histórico de faltas ou desistências tardias' },
];

/** Um pedido, com o que ajuda a decidir e o telefone (documento 06, seções 5, 6 e 8). */
@Component({
  selector: 'vk-detalhe-do-pedido',
  imports: [BotaoComponent, ErroComponent, EscolhaComponent, FocoDirective],
  template: `
    @if (recusando()) {
      <h1 vkFoco>Recusar {{ primeiroNome() }}?</h1>
      <p>{{ primeiroNome() }} não poderá pedir de novo nesta partida.</p>
      <vk-escolha
        nome="motivo"
        [rotulo]="'O motivo que ' + primeiroNome() + ' vai receber'"
        [opcoes]="motivos"
        [marcadas]="[motivo()]"
        (tocada)="motivo.set($event)"
      />
    } @else {
      <h1 vkFoco>{{ pedido().nome }}</h1>
      <p class="leve">Pediu {{ formatarQuando(pedido().pedidoEm) }}</p>
      @if (pedido().mensagem) {
        <blockquote>{{ pedido().mensagem }}</blockquote>
      }
      <dl>
        @if (pedido().posicoes.length > 0) {
          <div>
            <dt>Posição</dt>
            <dd>{{ nomeDasPosicoes(pedido().posicoes) }}</dd>
          </div>
        }
        <div>
          <dt>Histórico</dt>
          <dd>{{ textoDosJogos(pedido()) }}</dd>
        </div>
        <div>
          <dt>WhatsApp</dt>
          <dd>{{ formatarTelefone(pedido().telefone) }}</dd>
        </div>
      </dl>
      <a vkBotao secundario target="_blank" rel="noopener noreferrer" [href]="conversa()"
        >Conversar no WhatsApp</a
      >
      @if (vagas() === 0) {
        <p class="leve">
          A partida está lotada. Com a aprovação, {{ primeiroNome() }} entra na lista de espera.
        </p>
      }
    }

    @if (formulario().erroEm('geral'); as mensagem) {
      <vk-erro>{{ mensagem }}</vk-erro>
    }
    @if (recusando()) {
      <div class="lado-a-lado">
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario().ocupado()"
          (click)="abrirRecusa(false)"
        >
          Voltar
        </button>
        <button
          vkBotao
          type="button"
          [ocupado]="formulario().ocupado()"
          (click)="recusar.emit(motivo())"
        >
          Recusar
        </button>
      </div>
    } @else {
      <div class="acoes">
        <button vkBotao type="button" [ocupado]="formulario().ocupado()" (click)="aprovar.emit()">
          {{ vagas() === 0 ? 'Aprovar para a lista de espera' : 'Aprovar' }}
        </button>
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario().ocupado()"
          (click)="abrirRecusa(true)"
        >
          Recusar
        </button>
      </div>
    }
  `,
  styleUrl: './detalhe-do-pedido.component.scss',
})
export class DetalheDoPedidoComponent {
  readonly pedido = input.required<PedidoDaApi>();
  readonly vagas = input.required<number>();
  readonly formulario = input.required<Formulario>();

  readonly aprovar = output<void>();
  readonly recusar = output<MotivoDaRecusa | null>();

  protected readonly recusando = signal(false);
  protected readonly motivo = signal<MotivoDaRecusa | null>(null);
  protected readonly primeiroNome = computed(() => this.pedido().nome.split(' ')[0]);
  /** O endereço do WhatsApp quer só os números, com o 55 na frente. */
  protected readonly conversa = computed(
    () => `https://wa.me/${this.pedido().telefone.replace(/\D/g, '')}`,
  );

  protected readonly motivos = MOTIVOS;
  protected readonly formatarQuando = formatarQuando;
  protected readonly formatarTelefone = formatarTelefone;
  protected readonly nomeDasPosicoes = nomeDasPosicoes;
  protected readonly textoDosJogos = textoDosJogos;

  protected abrirRecusa(abre: boolean): void {
    this.formulario().limpar();
    this.recusando.set(abre);
  }
}
