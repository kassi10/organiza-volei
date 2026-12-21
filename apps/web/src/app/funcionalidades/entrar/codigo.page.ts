import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe } from '../../nucleo/api/erro-da-api';
import { LoginEmAndamentoService } from './login-em-andamento.service';
import { segundosQueFaltam } from './reenvio';

const DIGITOS = 6;

@Component({
  selector: 'vk-codigo',
  imports: [BotaoComponent, CampoComponent, EntradaDirective, RouterLink, TelaComponent],
  template: `
    <vk-tela semMenu voltarPara="/entrar">
      <h1>Digite o código</h1>
      <p class="apoio">
        Enviamos 6 números para <strong>{{ pedido().email }}</strong>
      </p>

      <form novalidate (submit)="$event.preventDefault(); entrar()">
        <vk-campo nome="codigo" rotulo="Código" [erro]="formulario.erroEm('codigo')">
          <input
            #codigo
            vkEntrada
            class="codigo"
            type="text"
            name="codigo"
            inputmode="numeric"
            autocomplete="one-time-code"
            placeholder="000000"
            (input)="digitou()"
          />
        </vk-campo>
        <button vkBotao type="submit" [ocupado]="formulario.ocupado()">Entrar</button>
      </form>

      <p class="apoio">Não chegou? Veja também o spam.</p>
      <p class="apoio" role="status">{{ aviso() }}</p>
      <button
        type="button"
        class="link"
        [disabled]="faltam() > 0 || formulario.ocupado()"
        (click)="reenviar()"
      >
        {{ faltam() > 0 ? 'Enviar de novo em ' + faltam() + ' s' : 'Enviar de novo' }}
      </button>
      <a class="link" routerLink="/entrar">Usar outro e-mail</a>
    </vk-tela>
  `,
  styleUrl: '../../compartilhado/formulario/formulario.scss',
})
export class CodigoPage {
  private readonly api = inject(ApiService);
  private readonly login = inject(LoginEmAndamentoService);
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('codigo');

  /** A rota só abre com um pedido guardado. */
  protected readonly pedido = signal(this.login.pedido()!);
  private readonly agora = signal(Date.now());
  protected readonly faltam = computed(() =>
    segundosQueFaltam(this.pedido().pedidoEm, this.agora()),
  );

  protected readonly formulario = new Formulario('codigo');
  protected readonly aviso = signal('');

  constructor() {
    const relogio = setInterval(() => this.agora.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(relogio));
    afterNextRender(() => this.campo().nativeElement.focus());
  }

  /** Deixa só os números, porque muita gente cola "482 913", e envia quando o código completa. */
  protected digitou(): void {
    const campo = this.campo().nativeElement;
    campo.value = campo.value.replace(/\D/g, '').slice(0, DIGITOS);
    if (campo.value.length === DIGITOS) {
      void this.entrar();
    }
  }

  protected async entrar(): Promise<void> {
    const campo = this.campo().nativeElement;
    this.aviso.set('');
    if (campo.value.length < DIGITOS) {
      this.formulario.mostrarErro('codigo', 'Digite os 6 números do código.');
      return;
    }
    await this.formulario.enviar(async () => {
      try {
        const resposta = await this.api.conferirCodigo(this.pedido().email, campo.value);
        await this.login.concluir(resposta);
      } catch (erro) {
        // Sem conexão, o código continua certo, e a pessoa só toca em Entrar de novo.
        if (codigoDe(erro) !== null) {
          campo.value = '';
        }
        throw erro;
      }
    });
  }

  protected async reenviar(): Promise<void> {
    const { email } = this.pedido();
    await this.formulario.enviar(async () => {
      await this.api.pedirCodigo(email);
      this.login.guardarPedido(email);
      this.pedido.set({ email, pedidoEm: Date.now() });
      this.agora.set(Date.now());
      this.aviso.set('Enviamos outro código.');
    });
  }
}
