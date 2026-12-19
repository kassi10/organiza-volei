import { Component, computed, input, signal } from '@angular/core';
import type { PartidaDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { mensagemDaPartida } from './mensagem-da-partida';

/** Leva a partida para o grupo, sem a API paga do WhatsApp (D-08). */
@Component({
  selector: 'vk-compartilhar',
  imports: [BotaoComponent],
  template: `
    <a vkBotao class="whatsapp" target="_blank" rel="noopener" [href]="whatsapp()">
      Compartilhar no grupo
    </a>
    <div>
      <button vkBotao secundario type="button" (click)="copiar(link(), 'Link copiado')">
        Copiar link
      </button>
      <button vkBotao secundario type="button" (click)="copiar(mensagem(), 'Mensagem copiada')">
        Copiar mensagem
      </button>
    </div>
    <p role="status">{{ aviso() }}</p>
    @if (naoCopiado(); as texto) {
      <textarea class="entrada" readonly rows="4" aria-label="Texto para copiar">{{
        texto
      }}</textarea>
    }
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

    div {
      display: flex;
      gap: 0.75rem;

      button {
        padding: 0.5rem 0.25rem;
      }
    }

    p {
      color: var(--vk-neutro);
      margin: 0;
      text-align: center;

      &:empty {
        display: none;
      }
    }
  `,
})
export class CompartilharComponent {
  readonly partida = input.required<PartidaDaApi>();

  protected readonly aviso = signal('');
  protected readonly naoCopiado = signal<string | null>(null);

  protected readonly link = computed(() => `${location.origin}/p/${this.partida().codigo}`);
  protected readonly mensagem = computed(() => mensagemDaPartida(this.partida(), this.link()));
  protected readonly whatsapp = computed(
    () => `https://wa.me/?text=${encodeURIComponent(this.mensagem())}`,
  );

  protected async copiar(texto: string, aviso: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(texto);
      this.naoCopiado.set(null);
      this.aviso.set(aviso);
    } catch {
      this.naoCopiado.set(texto);
      this.aviso.set('O navegador não deixou copiar. Copie o texto abaixo.');
    }
  }
}
