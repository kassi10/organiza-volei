import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { PartidaDaApi, Posicao } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { formatarQuando } from '../../compartilhado/partida/horario';
import { JaJogaComponent } from '../../compartilhado/partida/ja-joga.component';
import { posicoesPossiveis } from '../../compartilhado/partida/posicoes';
import { FALTA_POSICAO, PosicoesComponent } from '../../compartilhado/partida/posicoes.component';
import { VaiSairComponent } from '../../compartilhado/partida/vai-sair.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** A resposta do fixo, que não passa por aprovação (RN-26 e documento 05, seção 5.4). */
@Component({
  selector: 'vk-convite',
  imports: [
    BotaoComponent,
    ErroComponent,
    FocoDirective,
    JaJogaComponent,
    PosicoesComponent,
    VaiSairComponent,
  ],
  template: `
    @if (partida().souAdmin) {
      <h2>Falta confirmar a sua presença</h2>
    } @else {
      <h2>Você foi convidado por {{ partida().minha!.convidadoPor }}</h2>
    }
    <form novalidate (submit)="$event.preventDefault(); confirmar()">
      @if (partida().outroJogo; as outro) {
        <vk-ja-joga [jogo]="outro" />
      } @else if (perguntando()) {
        <vk-vai-sair [jogos]="partida().vaiSairDe">
          <h3 vkFoco>Ao confirmar, você sai de:</h3>
        </vk-vai-sair>
      } @else {
        <p class="leve">Confirme até {{ ate() }}. Depois disso, a vaga é liberada.</p>
        <vk-posicoes
          rotulo="Em que posição você joga nesta partida?"
          [jogo]="partida()"
          [marcadas]="posicoes()"
          [erro]="formulario.erroEm('posicoes')"
          (mudou)="posicoes.set($event); formulario.limpar()"
        />
      }
      @if (formulario.erroEm('geral'); as mensagem) {
        <vk-erro>{{ mensagem }}</vk-erro>
      }
      @if (perguntando()) {
        <button vkBotao type="button" [ocupado]="formulario.ocupado()" (click)="confirmar()">
          Confirmar mesmo assim
        </button>
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario.ocupado()"
          (click)="formulario.limpar(); perguntou.set(false)"
        >
          Voltar
        </button>
      } @else {
        @if (!partida().outroJogo) {
          <button vkBotao type="button" [ocupado]="formulario.ocupado()" (click)="confirmar()">
            Confirmar presença
          </button>
        }
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario.ocupado()"
          (click)="recusar()"
        >
          Não vou
        </button>
      }
    </form>
  `,
  styleUrl: './meu-lugar.component.scss',
})
export class ConviteComponent {
  private readonly api = inject(ApiService);

  readonly partida = input.required<PartidaDaApi>();

  readonly mudou = output<PartidaDaApi>();
  /** O convite não vale mais, com a mensagem da API. */
  readonly envelheceu = output<string>();

  protected readonly formulario = new Formulario();
  protected readonly posicoes = signal<Posicao[]>([]);
  /** Viu de onde sai se confirmar, e ainda não decidiu (RN-37). */
  protected readonly perguntou = signal(false);
  protected readonly perguntando = computed(() => this.perguntou() && !this.partida().outroJogo);
  protected readonly ate = computed(() => formatarQuando(this.partida().minha!.conviteAte!));

  protected async confirmar(): Promise<void> {
    if (posicoesPossiveis(this.partida()).length > 0 && this.posicoes().length === 0) {
      this.formulario.mostrarErro('posicoes', FALTA_POSICAO);
      return;
    }
    if (this.partida().vaiSairDe.length > 0 && !this.perguntou()) {
      this.formulario.limpar();
      this.perguntou.set(true);
      return;
    }
    await this.enviar(() => this.api.confirmarPresenca(this.partida().codigo, this.posicoes()));
  }

  protected recusar(): Promise<void> {
    return this.enviar(() => this.api.recusarConvite(this.partida().codigo));
  }

  private enviar(acao: () => Promise<PartidaDaApi>): Promise<void> {
    return this.formulario.enviar(async () => {
      try {
        this.mudou.emit(await acao());
      } catch (erro) {
        if (!codigoDe(erro)) {
          throw erro;
        }
        this.perguntou.set(false);
        this.envelheceu.emit(mensagemDe(erro));
      }
    });
  }
}
