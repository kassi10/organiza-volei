import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PartidaDaApi, PessoaNaPartida } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { FocoDirective } from '../../compartilhado/foco/foco.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';
import { impedimentoPara } from './pode-adicionar';

/** Os fixos que ainda não responderam e quem organiza, para os admins (RN-21, RN-22 e RN-83). */
@Component({
  selector: 'vk-organizacao',
  imports: [BotaoComponent, ErroComponent, FocoDirective, RouterLink],
  template: `
    @if (formulario.erroEm('geral'); as mensagem) {
      <vk-erro>{{ mensagem }}</vk-erro>
    }
    @if (convidados().length > 0 || podeConvidar()) {
      <section>
        @if (convidados().length > 0) {
          <h2>Convites pendentes ({{ convidados().length }})</h2>
          <ul>
            @for (convidado of convidados(); track convidado.pessoa) {
              <li>
                <span>{{ convidado.nome }}</span>
                <button
                  class="link"
                  type="button"
                  [attr.aria-label]="'Cancelar convite de ' + convidado.nome"
                  [disabled]="formulario.ocupado()"
                  (click)="cancelarConvite(convidado)"
                >
                  Cancelar convite
                </button>
              </li>
            }
          </ul>
        }
        @if (podeConvidar()) {
          <a vkBotao secundario [routerLink]="['/p', partida().codigo, 'fixos']">Adicionar fixos</a>
        }
      </section>
    }

    <section>
      <h2>Organização</h2>
      <ul>
        <li>
          <span>{{ partida().organizador }}</span>
          <span class="leve">Criou a partida</span>
        </li>
        @for (um of partida().coOrganizadores; track um.pessoa) {
          @if (tirando() === um.pessoa) {
            <li class="pergunta" vkFoco>
              <h3>
                {{ um.eu ? 'Sair da organização?' : 'Remover ' + um.nome + ' da organização?' }}
              </h3>
              <p class="leve">
                {{
                  um.eu
                    ? 'Você deixa de responder pedidos e de receber os avisos deles. Se for jogar, sua vaga continua.'
                    : 'A pessoa deixa de responder pedidos e de convidar. Se for jogar, a vaga dela continua.'
                }}
              </p>
              <div class="lado-a-lado">
                <button
                  vkBotao
                  secundario
                  type="button"
                  [ocupado]="formulario.ocupado()"
                  (click)="tirando.set(null)"
                >
                  Voltar
                </button>
                <button vkBotao type="button" [ocupado]="formulario.ocupado()" (click)="tirar(um)">
                  {{ um.eu ? 'Sair' : 'Remover' }}
                </button>
              </div>
            </li>
          } @else {
            <li>
              <span>{{ um.nome }}</span>
              @if (um.eu || partida().souOrganizador) {
                <button
                  class="link"
                  type="button"
                  [attr.aria-label]="um.eu ? null : 'Remover ' + um.nome"
                  (click)="formulario.limpar(); tirando.set(um.pessoa)"
                >
                  {{ um.eu ? 'Sair da organização' : 'Remover' }}
                </button>
              }
            </li>
          }
        }
      </ul>
      @if (podeAdicionar()) {
        <a vkBotao secundario [routerLink]="['/p', partida().codigo, 'organizadores']">
          Adicionar co-organizador
        </a>
      }
    </section>
  `,
  styleUrl: './organizacao.component.scss',
})
export class OrganizacaoComponent {
  private readonly api = inject(ApiService);

  readonly partida = input.required<PartidaDaApi>();

  readonly mudou = output<PartidaDaApi>();
  /** O que está na tela já não vale, com a mensagem da API: outra pessoa mexeu antes. */
  readonly envelheceu = output<string>();

  protected readonly formulario = new Formulario();
  /** De quem é a pergunta aberta antes de tirar da organização. */
  protected readonly tirando = signal<string | null>(null);

  protected readonly convidados = computed(() => this.partida().convidados ?? []);
  protected readonly podeConvidar = computed(() => !impedimentoPara('fixo', this.partida()));
  protected readonly podeAdicionar = computed(
    () => !impedimentoPara('co-organizador', this.partida()),
  );

  protected cancelarConvite({ pessoa }: PessoaNaPartida): Promise<void> {
    return this.enviar(() => this.api.cancelarConvite(this.partida().codigo, pessoa));
  }

  protected tirar({ pessoa }: PessoaNaPartida): Promise<void> {
    return this.enviar(() => this.api.tirarCoOrganizador(this.partida().codigo, pessoa));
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
      this.tirando.set(null);
    });
  }
}
