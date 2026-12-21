import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { CampoComponent } from '../campo/campo.component';
import { EntradaDirective } from '../campo/entrada.directive';

const HORAS = Array.from({ length: 24 }, (_, hora) => doisDigitos(hora));
const MINUTOS = Array.from({ length: 12 }, (_, i) => doisDigitos(i * 5));

/**
 * Uma hora do dia, escolhida em duas listas: horas e minutos de 5 em 5. O relógio do Android corta
 * os próprios botões quando o celular está com a fonte grande, e o site não consegue mudar isso.
 */
@Component({
  selector: 'vk-hora',
  imports: [CampoComponent, EntradaDirective],
  template: `
    <vk-campo [nome]="nome()" [rotulo]="rotulo()">
      <select #horas vkEntrada [invalida]="invalida()" (change)="mudarHora(horas.value)">
        <option value="" [selected]="partes().horas === ''">--</option>
        @for (hora of HORAS; track hora) {
          <option [value]="hora" [selected]="hora === partes().horas">{{ hora }}</option>
        }
      </select>
      <span aria-hidden="true">:</span>
      <select
        #minutos
        vkEntrada
        [nome]="nome() + '-minutos'"
        [attr.aria-label]="'Minutos de ' + rotulo()"
        [invalida]="invalida()"
        (change)="mudarMinutos(minutos.value)"
      >
        @for (minuto of minutosDaLista(); track minuto) {
          <option [value]="minuto" [selected]="minuto === minutosNaTela()">{{ minuto }}</option>
        }
      </select>
    </vk-campo>
  `,
  styles: `
    select {
      flex: 1;
    }

    span {
      font-weight: 500;
      margin: 0 -0.375rem;
    }
  `,
})
export class HoraComponent {
  /** Também é o id da lista das horas. A dos minutos fica com `nome-minutos`. */
  readonly nome = input.required<string>();
  readonly rotulo = input.required<string>();
  /** No formato 20:30, ou vazio. */
  readonly valor = input.required<string>();
  readonly invalida = input(false);

  /** A hora inteira, ou vazio enquanto falta escolher a hora. */
  readonly mudou = output<string>();

  protected readonly HORAS = HORAS;

  protected readonly partes = computed(() => {
    const [horas = '', minutos = ''] = this.valor().split(':');
    return { horas, minutos };
  });
  /** Os minutos escolhidos antes da hora ficam aqui até ela chegar, e também se ela for apagada. */
  protected readonly minutosNaTela = linkedSignal<{ minutos: string }, string>({
    source: this.partes,
    computation: ({ minutos }, anterior) => minutos || anterior?.value || '00',
  });
  /** Uma hora guardada antes das listas pode ter minutos fora dos 5 em 5. */
  protected readonly minutosDaLista = computed(() => {
    const minutos = this.minutosNaTela();
    return MINUTOS.includes(minutos) ? MINUTOS : [...MINUTOS, minutos].sort();
  });

  protected mudarHora(horas: string): void {
    this.mudou.emit(horas && `${horas}:${this.minutosNaTela()}`);
  }

  protected mudarMinutos(minutos: string): void {
    this.minutosNaTela.set(minutos);
    const { horas } = this.partes();
    if (horas) {
      this.mudou.emit(`${horas}:${minutos}`);
    }
  }
}

function doisDigitos(numero: number): string {
  return String(numero).padStart(2, '0');
}
