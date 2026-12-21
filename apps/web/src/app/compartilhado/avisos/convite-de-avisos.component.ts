import { Component, computed, inject, input, signal } from '@angular/core';
import { ArmazenamentoService, DA_PESSOA } from '../../nucleo/armazenamento/armazenamento.service';
import { AvisosService } from '../../nucleo/avisos/avisos.service';
import { BotaoComponent } from '../botao/botao.component';
import { ErroComponent } from '../erro/erro.component';
import { AvisosNoIphoneComponent } from './avisos-no-iphone.component';

/** O último pedido para o qual a pessoa respondeu "Agora não". */
const DISPENSADO = `${DA_PESSOA}avisos-dispensados`;

/** A pergunta que aparece depois do pedido (documento 05, seção 7). */
@Component({
  selector: 'vk-convite-de-avisos',
  imports: [AvisosNoIphoneComponent, BotaoComponent, ErroComponent],
  template: `
    @if (ativou()) {
      <p class="quadro" role="status">Pronto! Os avisos vão chegar neste aparelho.</p>
    } @else if (aparece()) {
      <section class="quadro">
        <h2>Quer ser avisado quando o organizador responder?</h2>
        @if (avisos.estado() === 'tela-inicial') {
          <vk-avisos-no-iphone />
        } @else {
          @if (avisos.falhou()) {
            <vk-erro>Não deu para ativar. Confira a internet e tente de novo.</vk-erro>
          }
          <button vkBotao type="button" [ocupado]="avisos.ativando()" (click)="ativar()">
            Permitir notificações
          </button>
        }
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="avisos.ativando()"
          (click)="dispensar()"
        >
          Agora não
        </button>
      </section>
    }
  `,
  styles: `
    .quadro {
      background: var(--vk-azul-claro);
      border-radius: 0.875rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin: 0;
      padding: 0.875rem 1rem;
    }

    h2 {
      font-size: 1.0625rem;
      line-height: 1.35;
      margin: 0;
    }
  `,
})
export class ConviteDeAvisosComponent {
  private readonly armazenamento = inject(ArmazenamentoService);
  protected readonly avisos = inject(AvisosService);

  readonly pedidoEm = input.required<string>();

  private readonly dispensado = signal(this.armazenamento.ler<string>(DISPENSADO));
  protected readonly ativou = signal(false);
  protected readonly aparece = computed(() => {
    const daParaAtivar = ['desligadas', 'tela-inicial'].includes(this.avisos.estado());
    const dispensado = this.dispensado();
    // As duas datas vêm da API no mesmo formato, e em ordem de texto ficam em ordem de tempo.
    return daParaAtivar && (dispensado === null || dispensado < this.pedidoEm());
  });

  constructor() {
    void this.avisos.verificar();
  }

  protected async ativar(): Promise<void> {
    await this.avisos.ativar();
    this.ativou.set(this.avisos.estado() === 'ativadas');
  }

  protected dispensar(): void {
    this.armazenamento.gravar(DISPENSADO, this.pedidoEm());
    this.dispensado.set(this.pedidoEm());
  }
}
