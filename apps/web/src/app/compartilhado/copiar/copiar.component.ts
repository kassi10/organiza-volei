import { Component, input, signal } from '@angular/core';
import { BotaoComponent } from '../botao/botao.component';

export interface TextoParaCopiar {
  botao: string;
  texto: string;
  aviso: string;
}

/** Um botão para cada texto. Se o navegador não deixa copiar, mostra o texto para a pessoa copiar. */
@Component({
  selector: 'vk-copiar',
  imports: [BotaoComponent],
  template: `
    <div>
      @for (um of textos(); track um.botao) {
        <button vkBotao secundario type="button" (click)="copiar(um)">{{ um.botao }}</button>
      }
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
export class CopiarComponent {
  readonly textos = input.required<TextoParaCopiar[]>();

  protected readonly aviso = signal('');
  protected readonly naoCopiado = signal<string | null>(null);

  protected async copiar({ texto, aviso }: TextoParaCopiar): Promise<void> {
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
