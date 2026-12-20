import { Location } from '@angular/common';
import { Component, computed, DestroyRef, inject, input, type OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { PartidaDaApi, Posicao } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarDia, formatarHorario } from '../../compartilhado/partida/horario';
import { nomeDoJogo } from '../../compartilhado/partida/nomes';
import { posicoesPossiveis } from '../../compartilhado/partida/posicoes';
import { FALTA_POSICAO, PosicoesComponent } from '../../compartilhado/partida/posicoes.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { podePedir, QUERO_JOGAR } from './pode-pedir';

/** O pedido de quem quer jogar (documento 05, seção 5.3). O login já passou quando ela abre. */
@Component({
  selector: 'vk-pedir',
  imports: [
    BotaoComponent,
    CampoComponent,
    EntradaDirective,
    ErroComponent,
    PosicoesComponent,
    RouterLink,
    TelaComponent,
  ],
  template: `
    <vk-tela [fecha]="veioDaPartida()" [voltarPara]="rota()">
      @if (partida(); as partida) {
        <h1>
          {{
            partida.vagasRestantes === 0
              ? 'Pedir lugar na lista de espera'
              : 'Pedir para participar'
          }}
        </h1>
        <p class="apoio">
          <strong>{{ nomeDoJogo(partida) }}, {{ quando() }}.</strong>
          @if (partida.vagasRestantes === 0) {
            A partida está lotada. Com o pedido aprovado, você entra na lista de espera.
          }
        </p>

        <form novalidate (submit)="$event.preventDefault(); enviar(mensagem.value)">
          <vk-posicoes
            rotulo="Em que posição você joga nesta partida?"
            [jogo]="partida"
            [marcadas]="posicoes()"
            [erro]="formulario.erroEm('posicoes')"
            (mudou)="posicoes.set($event); formulario.limpar()"
          />
          <vk-campo
            nome="mensagem"
            rotulo="Quer dizer algo ao organizador?"
            opcional
            [erro]="formulario.erroEm('mensagem')"
          >
            <textarea
              #mensagem
              vkEntrada
              maxlength="200"
              placeholder="Ex.: sou amigo do Bruno"
            ></textarea>
          </vk-campo>
          <p class="apoio">
            O organizador vai ver seu nome, seu telefone e quantos jogos você já cumpriu pelo app.
          </p>
          @if (formulario.erroEm('geral'); as mensagem) {
            <vk-erro>{{ mensagem }}</vk-erro>
          }
          <button vkBotao type="submit" [ocupado]="formulario.ocupado()">Enviar pedido</button>
        </form>
      } @else if (busca.falha(); as falha) {
        <h1>Pedir para participar</h1>
        <vk-erro>{{ falha.mensagem }}</vk-erro>
        @if (falha.codigo === 'PARTIDA_NAO_ENCONTRADA') {
          <a vkBotao routerLink="/jogos">Ver os jogos</a>
        } @else {
          <button vkBotao secundario type="button" (click)="abrir()">Tentar de novo</button>
        }
      } @else {
        <h1>Pedir para participar</h1>
        <p class="apoio" role="status">Carregando</p>
      }
    </vk-tela>
  `,
  styleUrls: ['../../compartilhado/formulario/formulario.scss', './pedir.page.scss'],
})
export class PedirPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly tela = inject(DestroyRef);

  /** Vêm do endereço: /p/abcde23456/pedir?acao=jogar. */
  readonly codigo = input.required<string>();
  readonly acao = input<string>();

  private readonly anterior = this.router
    .currentNavigation()
    ?.previousNavigation?.finalUrl?.toString();

  protected readonly rota = computed(() => `/p/${this.codigo()}`);
  protected readonly veioDaPartida = computed(() => this.anterior === this.rota());
  protected readonly busca = new Carregamento(() => this.api.verPartida(this.codigo()));
  /** Só quando dá mesmo para pedir: quem já pediu ou organiza está indo para a partida. */
  protected readonly partida = computed(() => {
    const partida = this.busca.dados();
    return partida && podePedir(partida) ? partida : null;
  });
  protected readonly quando = computed(() => {
    const { inicio, duracaoMin } = this.partida()!;
    return `${formatarDia(inicio)}, ${formatarHorario(inicio, duracaoMin)}`;
  });

  protected readonly formulario = new Formulario();
  protected readonly posicoes = signal<Posicao[]>([]);

  protected readonly nomeDoJogo = nomeDoJogo;

  ngOnInit(): void {
    void this.abrir();
  }

  protected async abrir(): Promise<void> {
    await this.busca.carregar();
    const partida = this.busca.dados();
    if (partida && !this.partida()) {
      await this.confirmarSozinho(partida);
      await this.irParaAPartida();
    }
  }

  /**
   * O fixo que tocou em Quero jogar e entrou não precisa tocar de novo (documento 05, seção 6). Se
   * falta a posição, ou se a confirmação falha, a página da partida mostra o convite.
   */
  private async confirmarSozinho(partida: PartidaDaApi): Promise<void> {
    if (
      this.acao() === QUERO_JOGAR &&
      !this.tela.destroyed &&
      partida.minha?.situacao === 'convidado' &&
      posicoesPossiveis(partida).length === 0
    ) {
      await this.api.confirmarPresenca(partida.codigo, []).catch(() => undefined);
    }
  }

  protected async enviar(mensagem: string): Promise<void> {
    if (posicoesPossiveis(this.partida()!).length > 0 && this.posicoes().length === 0) {
      this.formulario.mostrarErro('posicoes', FALTA_POSICAO);
      return;
    }
    await this.formulario.enviar(async () => {
      await this.api.pedirParaParticipar(this.codigo(), { posicoes: this.posicoes(), mensagem });
      await this.irParaAPartida();
    });
  }

  /** Sem deixar esta tela no caminho do botão voltar. */
  private async irParaAPartida(): Promise<void> {
    if (this.tela.destroyed) {
      return; // A pessoa já saiu daqui enquanto a resposta vinha.
    }
    if (this.veioDaPartida()) {
      this.location.back();
      return;
    }
    await this.router.navigateByUrl(this.rota(), { replaceUrl: true });
  }
}
