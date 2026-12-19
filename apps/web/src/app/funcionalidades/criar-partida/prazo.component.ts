import { Component, computed, input, output } from '@angular/core';
import type { Prazo } from '@voleka/contratos';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { EscolhaComponent, type Opcao } from '../../compartilhado/escolha/escolha.component';
import { horasEntre } from './sugestoes';

const HORAS = [2, 6, 12, 24, 48];

/** Um prazo em horas antes do jogo, ou com dia e hora. */
@Component({
  selector: 'vk-prazo',
  imports: [CampoComponent, EntradaDirective, EscolhaComponent],
  template: `
    <vk-escolha
      [nome]="nome()"
      [rotulo]="rotulo()"
      [dica]="dica()"
      [erro]="erro()"
      [opcoes]="opcoes()"
      [marcadas]="[marcada()]"
      (tocada)="mudou.emit($event === outro ? { data: '', hora: '' } : { horasAntes: $event })"
    />
    @if (exato(); as exato) {
      <div class="dois">
        <vk-campo [nome]="nome() + '-data'" rotulo="Dia">
          <input
            #data
            vkEntrada
            type="date"
            [value]="exato.data"
            (input)="mudou.emit({ data: data.value, hora: exato.hora })"
          />
        </vk-campo>
        <vk-campo [nome]="nome() + '-hora'" rotulo="Hora">
          <input
            #hora
            vkEntrada
            type="time"
            [value]="exato.hora"
            (input)="mudou.emit({ data: exato.data, hora: hora.value })"
          />
        </vk-campo>
      </div>
    }
  `,
  styleUrl: './passo.scss',
})
export class PrazoComponent {
  readonly nome = input.required<string>();
  readonly rotulo = input.required<string>();
  readonly dica = input('');
  readonly erro = input<string | null>(null);
  readonly valor = input.required<Prazo | null>();
  readonly inicio = input.required<Date | null>();
  readonly agora = input.required<Date>();

  readonly mudou = output<Prazo>();

  /** Nenhum prazo fica 0 horas antes do jogo. */
  protected readonly outro = 0;
  protected readonly opcoes = computed<Opcao<number>[]>(() => {
    const inicio = this.inicio();
    const faltam = inicio ? horasEntre(this.agora(), inicio) : 0;
    return [
      ...HORAS.map((horas, i) => ({
        valor: horas,
        nome: i === 0 ? `${horas}h antes` : `${horas}h`,
        desligada: faltam <= horas,
      })),
      { valor: this.outro, nome: 'Outro horário' },
    ];
  });

  protected readonly exato = computed(() => {
    const valor = this.valor();
    return valor && 'data' in valor ? valor : null;
  });

  protected readonly marcada = computed(() => {
    const valor = this.valor();
    return valor && 'horasAntes' in valor ? valor.horasAntes : valor && this.outro;
  });
}
