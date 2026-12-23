import { Component, computed, input, model, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PedidosDaPartida } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarQuando } from '../../compartilhado/partida/horario';
import { nomeDasPosicoes, vagasParaNovos } from '../../compartilhado/partida/nomes';
import { previsao, textoDaResposta, textoDosJogos } from './textos';

/** Todos os pedidos que esperam resposta, para aprovar vários de uma vez (documento 06, 4 e 7). */
@Component({
  selector: 'vk-lista-de-pedidos',
  imports: [BotaoComponent, ErroComponent, FocoDirective, RouterLink],
  template: `
    @if (perguntando()) {
      <h1 vkFoco>Aprovar {{ marcados().length }} pedidos?</h1>
      <p>{{ previsao(marcados().length, vagas()) }}</p>
      @if (formulario().erroEm('geral'); as mensagem) {
        <vk-erro>{{ mensagem }}</vk-erro>
      }
      <div class="lado-a-lado">
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario().ocupado()"
          (click)="desistir.emit()"
        >
          Voltar
        </button>
        <button
          vkBotao
          type="button"
          [ocupado]="formulario().ocupado()"
          (click)="aprovar.emit(marcados())"
        >
          Confirmar
        </button>
      </div>
    } @else {
      <h1 [vkFoco]="dados().respostas.length > 0">
        Pedidos{{ pedidos().length > 0 ? ' (' + pedidos().length + ')' : '' }}
      </h1>
      @if (dados().respostas.length > 0) {
        <ul class="respostas" role="status">
          @for (resposta of dados().respostas; track resposta.pessoa) {
            <li>{{ textoDaResposta(resposta) }}</li>
          }
        </ul>
      }

      @if (pedidos().length > 0) {
        <p class="leve">{{ textoDasVagas() }}</p>
        <ul class="pedidos">
          @for (pedido of pedidos(); track pedido.pessoa) {
            <li>
              <label>
                <input
                  type="checkbox"
                  [attr.aria-label]="'Marcar ' + pedido.nome"
                  [checked]="!desmarcados().has(pedido.pessoa)"
                  (change)="alternar(pedido.pessoa)"
                />
              </label>
              <a [routerLink]="[]" [queryParams]="{ pessoa: pedido.pessoa }" (click)="abriu.emit()">
                <strong>{{ pedido.nome }}</strong>
                <span class="leve">{{ formatarQuando(pedido.pedidoEm) }}</span>
                @if (pedido.posicoes.length > 0) {
                  <span>{{ nomeDasPosicoes(pedido.posicoes) }}</span>
                }
                <span>{{ textoDosJogos(pedido) }}</span>
                @if (pedido.mensagem) {
                  <span class="mensagem">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 5h16v11H10l-4 4v-4H4z" />
                    </svg>
                    Tem mensagem
                  </span>
                }
              </a>
            </li>
          }
        </ul>
        @if (formulario().erroEm('geral'); as mensagem) {
          <vk-erro>{{ mensagem }}</vk-erro>
        }
        <div class="pe">
          <button
            vkBotao
            type="button"
            [ocupado]="formulario().ocupado() || marcados().length === 0"
            (click)="tocarEmAprovar()"
          >
            {{ vagas() === 0 ? 'Aprovar para a lista de espera' : 'Aprovar selecionados' }} ({{
              marcados().length
            }})
          </button>
        </div>
      } @else {
        <p>Nenhum pedido esperando resposta.</p>
        <a vkBotao secundario [routerLink]="'/p/' + dados().partida.codigo">Ver a partida</a>
      }
    }
  `,
  styleUrls: ['../../compartilhado/tela/pe.scss', './lista-de-pedidos.component.scss'],
})
export class ListaDePedidosComponent {
  readonly dados = input.required<PedidosDaPartida>();
  readonly formulario = input.required<Formulario>();
  /** Mostra a pergunta "Aprovar 3 pedidos?" no lugar da lista. */
  readonly perguntando = input.required<boolean>();
  readonly desmarcados = model.required<ReadonlySet<string>>();

  readonly abriu = output<void>();
  readonly perguntar = output<void>();
  readonly desistir = output<void>();
  readonly aprovar = output<string[]>();

  protected readonly pedidos = computed(() => this.dados().pedidos);
  protected readonly vagas = computed(() => vagasParaNovos(this.dados().partida));
  protected readonly marcados = computed(() =>
    this.pedidos()
      .map(({ pessoa }) => pessoa)
      .filter((pessoa) => !this.desmarcados().has(pessoa)),
  );
  protected readonly textoDasVagas = computed(() => {
    const vagas = this.vagas();
    if (vagas === 0) {
      return this.dados().partida.vagasRestantes === 0
        ? 'A partida está lotada. Quem você aprovar vai para a lista de espera.'
        : 'As vagas livres são de quem já está na lista de espera. Quem você aprovar entra na lista.';
    }
    return vagas === 1 ? '1 vaga livre' : `${vagas} vagas livres`;
  });

  protected readonly formatarQuando = formatarQuando;
  protected readonly nomeDasPosicoes = nomeDasPosicoes;
  protected readonly previsao = previsao;
  protected readonly textoDaResposta = textoDaResposta;
  protected readonly textoDosJogos = textoDosJogos;

  protected alternar(pessoa: string): void {
    const novos = new Set(this.desmarcados());
    if (!novos.delete(pessoa)) {
      novos.add(pessoa);
    }
    this.desmarcados.set(novos);
  }

  /** Aprovar um só não pergunta: se foi sem querer, dá para remover a pessoa. */
  protected tocarEmAprovar(): void {
    if (this.marcados().length === 1) {
      this.aprovar.emit(this.marcados());
      return;
    }
    this.perguntar.emit();
  }
}
