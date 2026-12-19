import {
  afterNextRender,
  Component,
  type ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';

const SCRIPT = 'https://accounts.google.com/gsi/client';
const LARGURA_MAXIMA = 400;

/** Só o que o Voleka usa do Google Identity Services. */
interface GoogleIdentity {
  initialize(opcoes: {
    client_id: string;
    ux_mode: 'popup';
    callback: (resposta: { credential: string }) => void;
  }): void;
  renderButton(onde: HTMLElement, opcoes: Record<string, string | number>): void;
}

type JanelaComGoogle = Window & { google?: { accounts: { id: GoogleIdentity } } };

/** O botão oficial do Google. O script dele só é carregado quando este botão aparece. */
@Component({
  selector: 'vk-botao-google',
  template: `<div #lugar></div>`,
  styles: `
    /* Reserva o espaço, para o campo de e-mail não pular quando o botão chega. */
    div {
      display: flex;
      justify-content: center;
      min-height: 2.75rem;
    }
  `,
})
export class BotaoGoogleComponent {
  private readonly documento = inject(DOCUMENT);
  private readonly lugar = viewChild.required<ElementRef<HTMLElement>>('lugar');

  readonly clientId = input.required<string>();
  readonly credencial = output<string>();
  /** O script não carregou: sem internet, ou bloqueado no navegador. */
  readonly falhou = output();

  constructor() {
    afterNextRender(() => {
      if (this.google()) {
        this.mostrar();
      } else {
        this.carregar();
      }
    });
  }

  private carregar(): void {
    const script = this.documento.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.addEventListener('load', () => this.mostrar());
    script.addEventListener('error', () => {
      script.remove();
      this.falhou.emit();
    });
    this.documento.head.append(script);
  }

  private mostrar(): void {
    const google = this.google();
    if (!google) {
      this.falhou.emit();
      return;
    }
    const lugar = this.lugar().nativeElement;
    google.initialize({
      client_id: this.clientId(),
      ux_mode: 'popup',
      callback: ({ credential }) => this.credencial.emit(credential),
    });
    google.renderButton(lugar, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      logo_alignment: 'center',
      locale: 'pt-BR',
      width: Math.min(lugar.offsetWidth, LARGURA_MAXIMA),
    });
  }

  private google(): GoogleIdentity | undefined {
    return (this.documento.defaultView as JanelaComGoogle | null)?.google?.accounts.id;
  }
}
