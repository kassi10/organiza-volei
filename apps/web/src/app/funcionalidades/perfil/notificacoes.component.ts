import { Component, inject } from '@angular/core';
import { AvisosNoIphoneComponent } from '../../compartilhado/avisos/avisos-no-iphone.component';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { AvisosService } from '../../nucleo/avisos/avisos.service';

/** As notificações deste aparelho, no perfil (documento 12, seção 8). */
@Component({
  selector: 'vk-notificacoes',
  imports: [AvisosNoIphoneComponent, BotaoComponent, ErroComponent],
  template: `
    <h2>Notificações</h2>
    @switch (avisos.estado()) {
      @case ('verificando') {
        <p>Verificando</p>
      }
      @case ('ativadas') {
        <p role="status">Ativadas neste aparelho</p>
      }
      @case ('bloqueadas') {
        <p>
          Bloqueadas neste aparelho. Para receber, libere as notificações do Voleka nas
          configurações do navegador ou do aparelho.
        </p>
      }
      @case ('tela-inicial') {
        <vk-avisos-no-iphone />
      }
      @case ('indisponiveis') {
        <p>Não funcionam neste aparelho. Você recebe os avisos por e-mail.</p>
      }
      @default {
        <p>Desligadas neste aparelho. Você recebe os avisos por e-mail.</p>
        @if (avisos.falhou()) {
          <vk-erro>Não deu para ativar. Confira a internet e tente de novo.</vk-erro>
        }
        <button
          vkBotao
          secundario
          type="button"
          aria-label="Ativar notificações"
          [ocupado]="avisos.ativando()"
          (click)="avisos.ativar()"
        >
          Ativar
        </button>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1.75rem;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      font-size: 1.0625rem;
      margin-bottom: -0.5rem;
    }
  `,
})
export class NotificacoesComponent {
  protected readonly avisos = inject(AvisosService);

  constructor() {
    void this.avisos.verificar();
  }
}
