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

    .leve {
      color: var(--vk-neutro);
    }
  `,
})
export class CartaoDaPartidaComponent {
  readonly partida = input.required<ResumoDaPartida>();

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
