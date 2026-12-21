import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe } from '../../nucleo/api/erro-da-api';
import { BotaoGoogleComponent } from './botao-google.component';
import { LoginEmAndamentoService } from './login-em-andamento.service';
import { AMBIENTE_DO_GOOGLE, podeUsarGoogle } from './pode-usar-google';
import { ESPERA_PARA_REENVIAR_MS, VALIDADE_DO_CODIGO_MS } from './reenvio';

@Component({
  selector: 'vk-entrar',
  imports: [
    BotaoComponent,
    BotaoGoogleComponent,
    CampoComponent,
    EntradaDirective,
    RouterLink,
    TelaComponent,
  ],
  template: `
    <vk-tela alto semMenu voltarPara="/jogos">
      <h1>Entrar no Voleka</h1>
      <p class="apoio">Para pedir vaga ou criar uma partida.</p>

      @if (comGoogle()) {
        <vk-botao-google
          [clientId]="google.clientId"
          (credencial)="entrarComGoogle($event)"
          (falhou)="comGoogle.set(false)"
        />
        <div class="ou">ou</div>
      }

      <form novalidate (submit)="$event.preventDefault(); pedirCodigo(email.value)">
        <vk-campo nome="email" rotulo="E-mail" [erro]="formulario.erroEm('email')">
          <input
            #email
            vkEntrada
            type="email"
            name="email"
            autocomplete="email"
            placeholder="voce@exemplo.com"
            [value]="pedido?.email ?? ''"
          />
        </vk-campo>
        <button vkBotao type="submit" [ocupado]="formulario.ocupado()">Receber código</button>
        @if (temCodigo) {
          <a vkBotao secundario routerLink="/entrar/codigo">Já tenho o código</a>
        }
      </form>

      @if (dentroDeOutroApp) {
        <p class="apoio">Para usar sua conta Google, abra este link no navegador do celular.</p>
      }
    </vk-tela>
  `,
  styleUrl: '../../compartilhado/formulario/formulario.scss',
})
export class EntrarPage {
  private readonly api = inject(ApiService);
  private readonly login = inject(LoginEmAndamentoService);
  private readonly router = inject(Router);

  protected readonly google = inject(AMBIENTE_DO_GOOGLE);
  private readonly googleTermina = podeUsarGoogle(this.google.userAgent, this.google.standalone);
  protected readonly comGoogle = signal(this.google.clientId !== '' && this.googleTermina);
  protected readonly dentroDeOutroApp =
    this.google.clientId !== '' && !this.googleTermina && !this.google.standalone;

  /**
   * O último pedido deste aparelho. No iPhone, o app pode fechar enquanto a pessoa lê o e-mail, e
   * ela volta para cá com um código que ainda vale.
   */
  protected readonly pedido = this.login.pedido();
  protected readonly temCodigo =
    this.pedido !== null && Date.now() - this.pedido.pedidoEm < VALIDADE_DO_CODIGO_MS;

  /** Qualquer erro aparece no e-mail, que é o caminho que sempre funciona. */
  protected readonly formulario = new Formulario('email');

  protected async pedirCodigo(texto: string): Promise<void> {
    const email = texto.trim().toLowerCase();
    await this.formulario.enviar(async () => {
      if (!this.acabouDePedir(email)) {
        await this.enviarCodigo(email);
        this.login.guardarPedido(email);
      }
      await this.router.navigateByUrl('/entrar/codigo');
    });
  }

  /** Se a resposta de um pedido se perdeu, o código foi enviado mesmo assim: falta só digitar. */
  private async enviarCodigo(email: string): Promise<void> {
    try {
      await this.api.pedirCodigo(email);
    } catch (erro) {
      if (codigoDe(erro) !== 'AGUARDE_PARA_REENVIAR') {
        throw erro;
      }
    }
  }

  protected async entrarComGoogle(credencial: string): Promise<void> {
    await this.formulario.enviar(async () => {
      await this.login.concluir(await this.api.entrarComGoogle(credencial));
    });
  }

  /** Quem voltou da tela do código ainda tem um código valendo, e pedir outro daria erro. */
  private acabouDePedir(email: string): boolean {
    const pedido = this.login.pedido();
    return pedido?.email === email && Date.now() - pedido.pedidoEm < ESPERA_PARA_REENVIAR_MS;
  }
}
