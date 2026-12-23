import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { PartidaDaApi } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarQuando } from '../../compartilhado/partida/horario';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** Quem está confirmado deixa a vaga (documento 08, seções 3 e 4). */
@Component({
  selector: 'vk-desistir',
  imports: [BotaoComponent, CampoComponent, EntradaDirective, ErroComponent, FocoDirective],
  template: `
    @if (!perguntando()) {
      <p class="leve">
        @if (tarde()) {
          O prazo para desistir sem registro terminou {{ prazo() }}.
        } @else {
          Pode desistir sem registro até {{ prazo() }}.
        }
      </p>
      <button vkBotao secundario type="button" (click)="perguntar()">Desistir</button>
    } @else if (partida().souOrganizador && !partida().quemAssume) {
      <h3 vkFoco>Você não pode desistir agora</h3>
      <p>
        Não há ninguém para assumir a organização. Adicione um co-organizador, ou espere alguém
        confirmar.
      </p>
      <button vkBotao secundario type="button" (click)="perguntando.set(false)">Voltar</button>
    } @else {
      <h3 vkFoco>Desistir da partida?</h3>
      @if (partida().souOrganizador) {
        <p>
          A organização passa para <strong>{{ partida().quemAssume }}</strong>, e você deixa de
          organizar.
        </p>
      }
      @if (tarde()) {
        <p>
          O prazo terminou {{ prazo() }}. Se desistir agora, fica registrado como desistência tardia
          no seu histórico.
        </p>
        <vk-campo
          nome="justificativa"
          rotulo="Quer explicar o motivo?"
          opcional
          [erro]="formulario.erroEm('justificativa')"
        >
          <textarea
            vkEntrada
            maxlength="200"
            placeholder="Ex.: torci o tornozelo"
            (input)="justificativa.set($any($event.target).value)"
          ></textarea>
        </vk-campo>
      } @else {
        <p>Sua vaga fica livre para outra pessoa. Isso não fica registrado.</p>
      }
      @if (formulario.erroEm('geral'); as mensagem) {
        <vk-erro>{{ mensagem }}</vk-erro>
      }
      <div class="lado-a-lado">
        <button
          vkBotao
          secundario
          type="button"
          [ocupado]="formulario.ocupado()"
          (click)="perguntando.set(false)"
        >
          Voltar
        </button>
        <button vkBotao type="button" [ocupado]="formulario.ocupado()" (click)="desistir()">
          {{ tarde() ? 'Desistir mesmo assim' : 'Desistir' }}
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      border-top: 1px solid var(--vk-linha);
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      padding-top: 0.75rem;
    }

    h3,
    p {
      margin: 0;
    }

    h3 {
      font-size: 1rem;
    }

    .leve {
      color: var(--vk-neutro);
      font-size: 0.9375rem;
    }

    textarea {
      height: auto;
      min-height: 5rem;
      padding: 0.75rem 0.875rem;
    }

    .lado-a-lado {
      display: flex;
      gap: 0.75rem;
    }
  `,
})
export class DesistirComponent {
  private readonly api = inject(ApiService);

  readonly partida = input.required<PartidaDaApi>();

  readonly mudou = output<PartidaDaApi>();
  /** O que está na tela já não vale, com a mensagem da API. */
  readonly envelheceu = output<string>();

  protected readonly formulario = new Formulario();
  protected readonly perguntando = signal(false);
  protected readonly justificativa = signal('');
  private readonly agora = signal(new Date());

  protected readonly prazo = computed(() => formatarQuando(this.partida().prazoParaDesistir));
  protected readonly tarde = computed(
    () => this.agora() > new Date(this.partida().prazoParaDesistir),
  );

  /** O prazo pode ter passado com a página aberta. */
  protected perguntar(): void {
    this.agora.set(new Date());
    this.justificativa.set('');
    this.formulario.limpar();
    this.perguntando.set(true);
  }

  protected desistir(): Promise<void> {
    return this.formulario.enviar(async () => {
      try {
        this.mudou.emit(await this.api.desistir(this.partida().codigo, this.justificativa()));
      } catch (erro) {
        if (!codigoDe(erro)) {
          throw erro;
        }
        this.perguntando.set(false);
        this.envelheceu.emit(mensagemDe(erro));
      }
    });
  }
}
