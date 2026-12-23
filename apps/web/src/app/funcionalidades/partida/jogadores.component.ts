import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { PartidaDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { nomeDasPosicoes } from '../../compartilhado/partida/nomes';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** Quem joga e, para o admin, quem espera vaga. A pessoa se vê em destaque (documento 08, seção 5). */
@Component({
  selector: 'vk-jogadores',
  imports: [BotaoComponent, ErroComponent, FocoDirective, NgTemplateOutlet],
  template: `
    @if (formulario.erroEm('geral'); as mensagem) {
      <vk-erro>{{ mensagem }}</vk-erro>
    }
    <section>
      <h2>Confirmados ({{ partida().quantosConfirmados }})</h2>
      <ul class="confirmados">
        @for (um of partida().confirmados; track $index) {
          <ng-container
            [ngTemplateOutlet]="linha"
            [ngTemplateOutletContext]="{ um, detalhe: nomeDasPosicoes(um.posicoes) }"
          />
        } @empty {
          <li>Ninguém confirmou ainda.</li>
        }
      </ul>
    </section>

    @if (fila().length > 0) {
      <section>
        <h2>Lista de espera ({{ fila().length }})</h2>
        <ol class="fila">
          @for (um of fila(); track um.pessoa) {
            <ng-container
              [ngTemplateOutlet]="linha"
              [ngTemplateOutletContext]="{ um, lugar: $index + 1 }"
            />
          }
        </ol>
        @if (partida().vagasRestantes > 0) {
          <button
            vkBotao
            type="button"
            [ocupado]="formulario.ocupado()"
            (click)="oferecer(fila()[0].pessoa)"
          >
            Oferecer a vaga a {{ fila()[0].nome }}
          </button>
        }
      </section>
    }

    <ng-template #linha let-um="um" let-detalhe="detalhe" let-lugar="lugar">
      @if (um.podeRemover && removendo() === um.pessoa) {
        <li class="pergunta" vkFoco>
          <h3>Remover {{ um.nome }} da partida?</h3>
          <p class="leve">
            A pessoa recebe um aviso e não poderá pedir de novo nesta partida.
            {{ lugar ? 'Ela sai da lista de espera.' : 'A vaga dela fica livre.' }}
          </p>
          <div class="lado-a-lado">
            <button
              vkBotao
              secundario
              type="button"
              [ocupado]="formulario.ocupado()"
              (click)="removendo.set(null)"
            >
              Voltar
            </button>
            <button
              vkBotao
              type="button"
              [ocupado]="formulario.ocupado()"
              (click)="remover(um.pessoa)"
            >
              Remover
            </button>
          </div>
        </li>
      } @else {
        <li [class.eu]="um.eu">
          <span class="quem">
            <span>{{ lugar ? lugar + 'º ' : '' }}{{ um.nome }}</span>
            @if (um.eu) {
              <span class="voce">Você</span>
            }
            @if (detalhe) {
              <span class="leve posicoes">{{ detalhe }}</span>
            }
          </span>
          @if (um.podeRemover) {
            <button
              class="link"
              type="button"
              [attr.aria-label]="'Remover ' + um.nome + ' da partida'"
              [disabled]="formulario.ocupado()"
              (click)="formulario.limpar(); removendo.set(um.pessoa)"
            >
              Remover
            </button>
          }
        </li>
      }
    </ng-template>
  `,
  styleUrls: ['../time/organizacao.component.scss', './jogadores.component.scss'],
})
export class JogadoresComponent {
  private readonly api = inject(ApiService);

  readonly partida = input.required<PartidaDaApi>();

  readonly mudou = output<PartidaDaApi>();
  /** O que está na tela já não vale, com a mensagem da API: outra pessoa mexeu antes. */
  readonly envelheceu = output<string>();

  protected readonly formulario = new Formulario();
  /** De quem é a pergunta aberta antes de remover. */
  protected readonly removendo = signal<string | null>(null);
  protected readonly fila = computed(() => this.partida().fila ?? []);

  protected readonly nomeDasPosicoes = nomeDasPosicoes;

  protected remover(pessoa: string): Promise<void> {
    return this.enviar(() => this.api.removerJogador(this.partida().codigo, pessoa));
  }

  protected oferecer(pessoa: string): Promise<void> {
    return this.enviar(() => this.api.oferecerVaga(this.partida().codigo, pessoa));
  }

  private enviar(acao: () => Promise<PartidaDaApi>): Promise<void> {
    return this.formulario.enviar(async () => {
      try {
        this.mudou.emit(await acao());
      } catch (erro) {
        if (!codigoDe(erro)) {
          throw erro;
        }
        this.envelheceu.emit(mensagemDe(erro));
      }
      this.removendo.set(null);
    });
  }
}
