import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ResumoDaPartida } from '@voleka/contratos';
import { SituacaoComponent } from '../situacao/situacao.component';
import { formatarDia, formatarHorario } from './horario';
import {
  jeitoQuePedePosicao,
  nomeDoJogo,
  publicoDoJogo,
  SITUACAO,
  textoDasVagas,
  textoDoMinimo,
} from './nomes';

/** Uma partida numa lista. Tocar em qualquer ponto abre a página dela. */
@Component({
  selector: 'vk-cartao-da-partida',
  imports: [RouterLink, SituacaoComponent],
  template: `
    <a [routerLink]="['/p', partida().codigo]">
      <span class="topo">
        <strong>{{ quando() }}</strong>
        <vk-situacao [tom]="situacao().tom">{{ situacao().nome }}</vk-situacao>
      </span>
      @if (etiquetas().length > 0) {
        <span class="etiquetas">
          @for (etiqueta of etiquetas(); track etiqueta) {
            <span class="etiqueta">{{ etiqueta }}</span>
          }
        </span>
      }
      <span>{{ jogo() }}</span>
      <span class="leve">{{ publicoDoJogo(partida()) }}</span>
      <span class="leve">{{ partida().local?.quadra ?? 'Local a definir' }}</span>
      @if (vagas(); as vagas) {
        <span class="leve">{{ vagas }}</span>
      }
    </a>
  `,
  styles: `
    a {
      background: #fff;
      border: 1px solid var(--vk-linha);
      border-radius: 0.875rem;
      color: inherit;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
      overflow-wrap: anywhere;
      padding: 0.875rem 1rem;
      text-decoration: none;
    }

    .topo {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 0.75rem;
      justify-content: space-between;
    }

    .etiquetas {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 0.375rem;
      margin: 0.125rem 0;
    }

    .etiqueta {
      background: var(--vk-azul-claro);
      border-radius: 0.375rem;
      color: var(--vk-azul);
      font-size: 0.8125rem;
      font-weight: 500;
      padding: 0.125rem 0.5rem;
    }

    .leve {
      color: var(--vk-neutro);
    }
  `,
})
export class CartaoDaPartidaComponent {
  readonly partida = input.required<ResumoDaPartida>();
  /** O lugar da pessoa na partida, nas listas que são dela. */
  readonly etiquetas = input<readonly string[]>([]);

  protected readonly situacao = computed(() => SITUACAO[this.partida().situacao]);
  protected readonly jogo = computed(() => {
    const jeito = jeitoQuePedePosicao(this.partida().jeitoDeJogar);
    return [nomeDoJogo(this.partida()), jeito?.toLowerCase()].filter(Boolean).join(', ');
  });
  protected readonly quando = computed(() => {
    const { inicio, duracaoMin } = this.partida();
    return `${formatarDia(inicio)}, ${formatarHorario(inicio, duracaoMin)}`;
  });
  protected readonly vagas = computed(() => {
    const { situacao, vagasRestantes, faltamParaOMinimo } = this.partida();
    if (situacao === 'encerrada') {
      return null;
    }
    return vagasRestantes === 0
      ? 'Lotada'
      : `${textoDasVagas(vagasRestantes)}, ${textoDoMinimo(faltamParaOMinimo)}`;
  });

  protected readonly publicoDoJogo = publicoDoJogo;
}
