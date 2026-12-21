import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import type { FiltroDaLista } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { EscolhaComponent } from '../../compartilhado/escolha/escolha.component';
import { opcoesDe } from '../../compartilhado/escolha/opcoes-de';
import { diaEmChapeco } from '../../compartilhado/partida/horario';
import {
  NOME_CURTO_DA_MODALIDADE,
  NOME_DA_CATEGORIA,
  NOME_DO_NIVEL,
} from '../../compartilhado/partida/nomes';
import { ehData, filtrosMarcados, NOME_DO_DIA, NOME_DO_PERIODO } from './filtros';

/** Os filtros da lista de jogos (RN-54): um valor por filtro, e tocar no marcado desmarca. */
@Component({
  selector: 'vk-filtros',
  imports: [BotaoComponent, CampoComponent, EntradaDirective, EscolhaComponent],
  template: `
    <button
      #abrir
      vkBotao
      secundario
      type="button"
      [attr.aria-expanded]="aberto()"
      (click)="mostrar(!aberto())"
    >
      {{ marcados().length > 0 ? 'Filtros (' + marcados().length + ')' : 'Filtros' }}
    </button>

    @if (aberto()) {
      <div class="filtros">
        <vk-escolha
          nome="dia"
          rotulo="Dia"
          [opcoes]="dias"
          [marcadas]="[comData() ? 'data' : (filtro().dia ?? null)]"
          (tocada)="tocarDia($event)"
        />
        @if (comData()) {
          <vk-campo nome="data" rotulo="Data">
            <input
              #data
              vkEntrada
              type="date"
              [min]="hoje"
              [value]="ehData(filtro().dia) ? filtro().dia : ''"
              (input)="escolherData(data)"
            />
          </vk-campo>
        }
        <vk-escolha
          nome="periodo"
          rotulo="Horário"
          [opcoes]="periodos"
          [marcadas]="[filtro().periodo ?? null]"
          (tocada)="tocar('periodo', $event)"
        />
        <vk-escolha
          nome="modalidade"
          rotulo="Modalidade"
          [opcoes]="modalidades"
          [marcadas]="[filtro().modalidade ?? null]"
          (tocada)="tocar('modalidade', $event)"
        />
        <vk-escolha
          nome="categoria"
          rotulo="Categoria"
          [opcoes]="categorias"
          [marcadas]="[filtro().categoria ?? null]"
          (tocada)="tocar('categoria', $event)"
        />
        <vk-escolha
          nome="nivel"
          rotulo="Nível"
          [opcoes]="niveis"
          [marcadas]="[filtro().nivel ?? null]"
          (tocada)="tocar('nivel', $event)"
        />
        <button vkBotao type="button" (click)="fechar()">Ver jogos</button>
      </div>
    } @else if (marcados().length > 0) {
      <div class="marcados">
        @for (marcado of marcados(); track marcado.campo) {
          <button
            type="button"
            [attr.aria-label]="'Tirar o filtro ' + marcado.nome"
            (click)="tirar(marcado.campo)"
          >
            {{ marcado.nome }}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
          </button>
        }
      </div>
    }
  `,
  styles: `
    :host,
    .filtros {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .filtros {
      border-bottom: 1px solid var(--vk-linha);
      gap: 1.25rem;
      padding: 0.5rem 0 1.25rem;
    }

    .marcados {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;

      button {
        align-items: center;
        background: var(--vk-azul-claro);
        border: 1px solid var(--vk-azul);
        border-radius: 0.625rem;
        color: var(--vk-azul);
        cursor: pointer;
        display: flex;
        font: inherit;
        font-size: 0.9375rem;
        font-weight: 500;
        gap: 0.375rem;
        min-height: 2.75rem;
        padding: 0 0.625rem 0 0.875rem;
      }

      svg {
        height: 1.125rem;
        stroke: currentcolor;
        stroke-linecap: round;
        stroke-width: 2;
        width: 1.125rem;
      }
    }
  `,
})
export class FiltrosComponent {
  readonly filtro = input.required<FiltroDaLista>();
  readonly mudou = output<FiltroDaLista>();

  private readonly botaoDeAbrir = viewChild.required<unknown, ElementRef<HTMLElement>>('abrir', {
    read: ElementRef,
  });
  protected readonly aberto = signal(false);
  private readonly pedindoData = signal(false);

  protected readonly marcados = computed(() => filtrosMarcados(this.filtro()));
  protected readonly comData = computed(() => this.pedindoData() || ehData(this.filtro().dia));

  protected readonly hoje = diaEmChapeco(new Date());
  protected readonly dias = opcoesDe({ ...NOME_DO_DIA, data: 'Escolher data' });
  protected readonly periodos = opcoesDe(NOME_DO_PERIODO);
  protected readonly modalidades = opcoesDe(NOME_CURTO_DA_MODALIDADE);
  protected readonly categorias = opcoesDe(NOME_DA_CATEGORIA);
  protected readonly niveis = opcoesDe(NOME_DO_NIVEL);
  protected readonly ehData = ehData;

  protected mudar<Campo extends keyof FiltroDaLista>(
    campo: Campo,
    valor: FiltroDaLista[Campo],
  ): void {
    this.mudou.emit({ ...this.filtro(), [campo]: valor });
  }

  protected tocar<Campo extends keyof FiltroDaLista>(
    campo: Campo,
    valor: FiltroDaLista[Campo],
  ): void {
    this.mudar(campo, this.filtro()[campo] === valor ? undefined : valor);
  }

  protected tocarDia(dia: string): void {
    if (dia === 'data') {
      this.pedindoData.set(!this.comData());
      this.mudar('dia', undefined);
      return;
    }
    this.pedindoData.set(false);
    this.tocar('dia', dia);
  }

  /** Com a data pela metade, vale a de antes: o navegador informa valor vazio ou um ano como 0002. */
  protected escolherData({ value, validity }: HTMLInputElement): void {
    this.pedindoData.set(true);
    if (ehData(value)) {
      this.mudar('dia', value);
    } else if (value === '' && !validity.badInput) {
      this.mudar('dia', undefined);
    }
  }

  protected mostrar(aberto: boolean): void {
    this.aberto.set(aberto);
    this.pedindoData.set(false);
  }

  protected fechar(): void {
    this.mostrar(false);
    this.focar();
  }

  protected tirar(campo: keyof FiltroDaLista): void {
    this.mudar(campo, undefined);
    this.focar();
  }

  limpar(): void {
    this.pedindoData.set(false);
    this.mudou.emit({});
    this.focar();
  }

  /** O botão tocado some da tela. Sem isso, quem usa leitor de tela perde o lugar. */
  private focar(): void {
    this.botaoDeAbrir().nativeElement.focus();
  }
}
