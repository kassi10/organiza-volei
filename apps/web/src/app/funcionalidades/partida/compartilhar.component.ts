import { Component, computed, input } from '@angular/core';
import type { PartidaDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CopiarComponent } from '../../compartilhado/copiar/copiar.component';
import { copiarLinkDa, linkDa } from '../../compartilhado/partida/link';
import { mensagemDaPartida } from './mensagem-da-partida';

/** Leva a partida para o grupo, sem a API paga do WhatsApp (D-08). */
@Component({
  selector: 'vk-compartilhar',
  imports: [BotaoComponent, CopiarComponent],
  template: `
    <a vkBotao class="whatsapp" target="_blank" rel="noopener" [href]="whatsapp()">
      Compartilhar no grupo
    </a>
    <vk-copiar [textos]="textos()" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .whatsapp {
      background: var(--vk-whatsapp);
      border-color: var(--vk-whatsapp);
      color: #052e16;
      min-height: 3.25rem;
    }
  `,
})
export class CompartilharComponent {
  readonly partida = input.required<PartidaDaApi>();

  private readonly mensagem = computed(() =>
    mensagemDaPartida(this.partida(), linkDa(this.partida().codigo)),
  );
  protected readonly textos = computed(() => [
    copiarLinkDa(this.partida().codigo),
    { botao: 'Copiar mensagem', texto: this.mensagem(), aviso: 'Mensagem copiada' },
  ]);
  protected readonly whatsapp = computed(
    () => `https://wa.me/?text=${encodeURIComponent(this.mensagem())}`,
  );
}
