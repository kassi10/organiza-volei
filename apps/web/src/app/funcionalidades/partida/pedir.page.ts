import { Component, computed, DestroyRef, inject, input, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
import { VoltaParaAPartida } from '../../compartilhado/partida/volta-para-a-partida';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe } from '../../nucleo/api/erro-da-api';
import { tirarDoEstado } from '../../nucleo/navegacao/tirar-do-estado';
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
    <vk-tela [fecha]="volta.veioDaPartida()" [voltarPara]="volta.rota()">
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
  private readonly tela = inject(DestroyRef);

  /** Vem do endereço: /p/abcde23456/pedir. */
  readonly codigo = input.required<string>();

  /** Só vem de quem acabou de entrar (D-31). */
  private readonly acao = tirarDoEstado<string>('acao');

  protected readonly volta = new VoltaParaAPartida(this.codigo);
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
      await this.volta.ir();
    }
  }

  /**
   * O fixo que tocou em Quero jogar e entrou não precisa tocar de novo (documento 05, seção 6). Se
   * falta a posição, se tem outra partida no horário ou se a confirmação falha, a página da partida
   * mostra o convite.
   */
  private async confirmarSozinho(partida: PartidaDaApi): Promise<void> {
    if (
      this.acao === QUERO_JOGAR &&
      !this.tela.destroyed &&
      partida.minha?.situacao === 'convidado' &&
      !partida.outroJogo &&
      partida.vaiSairDe.length === 0 &&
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
      const pedido = { posicoes: this.posicoes(), mensagem };
      await this.api.pedirParaParticipar(this.codigo(), pedido).catch((erro: unknown) => {
        // A página da partida diz qual é a outra.
        if (codigoDe(erro) !== 'JA_JOGA_NO_HORARIO') {
          throw erro;
        }
      });
      await this.volta.ir();
    });
  }
}
