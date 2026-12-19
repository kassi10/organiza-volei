import { Location } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import type { PartidaDaApi } from '@voleka/contratos';
import { filter, firstValueFrom, race, timer } from 'rxjs';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { campoDoErro, Formulario } from '../../compartilhado/formulario/formulario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { PassoDetalhesComponent } from './passo-detalhes.component';
import { PassoJogoComponent } from './passo-jogo.component';
import { PassoQuandoComponent } from './passo-quando.component';
import { PassoVagasComponent } from './passo-vagas.component';
import { RascunhoService } from './rascunho.service';

const TITULOS = ['O jogo', 'Quando e onde', 'Vagas e prazos', 'Detalhes e revisão'];
const ULTIMO = TITULOS.length;

const PASSO_DO_CAMPO: Record<string, number> = {
  data: 2,
  minutos: 2,
  quadra: 2,
  vagas: 3,
  minimo: 3,
  posicoes: 3,
  prazoParaFechar: 3,
  prazoParaDesistir: 3,
};

/** Um passo por tela (D-23). O passo fica no endereço, e o botão voltar do celular volta um. */
@Component({
  selector: 'vk-criar-partida',
  imports: [
    BotaoComponent,
    ErroComponent,
    PassoDetalhesComponent,
    PassoJogoComponent,
    PassoQuandoComponent,
    PassoVagasComponent,
    TelaComponent,
  ],
  providers: [RascunhoService],
  template: `
    <vk-tela fecha>
      <div class="barra" aria-hidden="true">
        @for (titulo of titulos; track titulo) {
          <span [class.feito]="$index < atual()"></span>
        }
      </div>
      <p class="contagem">Passo {{ atual() }} de {{ titulos.length }}</p>
      <h1 #titulo tabindex="-1">{{ titulos[atual() - 1] }}</h1>

      <form novalidate (submit)="$event.preventDefault(); continuar()">
        @switch (atual()) {
          @case (1) {
            <vk-passo-jogo [formulario]="formulario" />
          }
          @case (2) {
            <vk-passo-quando [formulario]="formulario" />
          }
          @case (3) {
            <vk-passo-vagas [formulario]="formulario" />
          }
          @case (4) {
            <vk-passo-detalhes [formulario]="formulario" (alterar)="irPara($event)" />
          }
        }
        @if (formulario.erroEm('geral'); as mensagem) {
          <vk-erro>{{ mensagem }}</vk-erro>
        }
        <div class="lado-a-lado">
          @if (atual() > 1) {
            <button
              vkBotao
              secundario
              type="button"
              [ocupado]="formulario.ocupado()"
              (click)="voltar()"
            >
              Voltar
            </button>
          }
          <button vkBotao type="submit" [ocupado]="formulario.ocupado()">
            {{ atual() === titulos.length ? 'Criar partida' : 'Continuar' }}
          </button>
        </div>
      </form>
    </vk-tela>
  `,
  styleUrls: ['../../compartilhado/formulario/formulario.scss', './criar-partida.page.scss'],
})
export class CriarPartidaPage {
  private readonly api = inject(ApiService);
  private readonly injector = inject(Injector);
  private readonly location = inject(Location);
  private readonly rascunho = inject(RascunhoService);
  private readonly router = inject(Router);

  /** Vem do endereço: /partidas/nova?passo=2. */
  readonly passo = input<unknown>();

  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly saindo = signal(false);

  protected readonly titulos = TITULOS;
  protected readonly formulario = new Formulario();

  /** O passo do endereço, sem pular nenhum que ainda tenha algo faltando. */
  protected readonly atual = computed(() => {
    if (this.saindo()) {
      return ULTIMO;
    }
    const pedido = Math.max(Math.trunc(Number(this.passo())) || 1, 1);
    const incompleto = [1, 2, 3].find((passo) => this.rascunho.falta(passo)) ?? ULTIMO;
    return Math.min(pedido, incompleto);
  });

  constructor() {
    this.rascunho.mudou.subscribe(() => this.formulario.limpar());
  }

  protected async continuar(): Promise<void> {
    const passo = this.atual();
    if (passo === ULTIMO) {
      await this.formulario.enviar(() => this.criar());
      return;
    }
    this.rascunho.atualizarHora();
    const falta = this.rascunho.falta(passo);
    if (falta) {
      this.formulario.mostrarErro(falta.campo, falta.mensagem);
      return;
    }
    await this.irPara(passo + 1);
  }

  protected async irPara(passo: number): Promise<void> {
    this.formulario.limpar();
    this.rascunho.atualizarHora();
    await this.router.navigate(['/partidas/nova'], {
      queryParams: { passo },
      state: { passosAtras: this.passosAtras() + 1 },
    });
    await this.proximoDesenho();
    // Sem isto, o leitor de tela não percebe que o passo mudou.
    this.titulo().nativeElement.focus({ preventScroll: true });
  }

  protected voltar(): void {
    this.formulario.limpar();
    if (this.passosAtras() > 0) {
      this.location.back();
      return;
    }
    // A pessoa abriu o endereço direto neste passo.
    void this.router.navigate(['/partidas/nova'], {
      queryParams: { passo: this.atual() - 1 },
      replaceUrl: true,
    });
  }

  private async criar(): Promise<void> {
    try {
      await this.abrirPartida(await this.api.criarPartida(this.rascunho.paraEnviar()));
    } catch (erro) {
      const passo = PASSO_DO_CAMPO[campoDoErro(erro) ?? ''];
      if (passo) {
        await this.irPara(passo);
      }
      throw erro;
    }
  }

  /** Volta até antes do primeiro "Continuar", para o botão voltar não passar pelo formulário. */
  private async abrirPartida(criada: PartidaDaApi): Promise<void> {
    this.saindo.set(true);
    const passos = this.passosAtras();
    if (passos > 0) {
      const voltou = this.router.events.pipe(filter((evento) => evento instanceof NavigationEnd));
      const espera = firstValueFrom(race(voltou, timer(1000)));
      this.location.historyGo(-passos);
      await espera;
    }
    this.rascunho.apagar();
    await this.router.navigateByUrl(`/p/${criada.codigo}`, { replaceUrl: true, state: { criada } });
  }

  /** Quantos passos desta tela estão no caminho do botão voltar. */
  private passosAtras(): number {
    return (this.location.getState() as { passosAtras?: number } | null)?.passosAtras ?? 0;
  }

  private proximoDesenho(): Promise<void> {
    return new Promise((seguir) => afterNextRender(() => seguir(), { injector: this.injector }));
  }
}
