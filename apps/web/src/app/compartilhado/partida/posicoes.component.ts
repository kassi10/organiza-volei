import { Component, computed, input, output } from '@angular/core';
import type { Posicao } from '@voleka/contratos';
import { EscolhaComponent } from '../escolha/escolha.component';
import { NOME_DA_POSICAO } from './nomes';
import { alternarPosicao, type JogoComPosicoes, posicoesPossiveis } from './posicoes';

export const FALTA_POSICAO = 'Marque pelo menos uma posição.';

/** As posições que a pessoa joga. Não aparece quando a partida não pede posição (RN-109). */
@Component({
  selector: 'vk-posicoes',
  imports: [EscolhaComponent],
  template: `
    @if (opcoes().length > 0) {
      <vk-escolha
        nome="posicoes"
        dica="Marque uma ou mais."
        [rotulo]="rotulo()"
        [opcoes]="opcoes()"
        [marcadas]="marcadas()"
        [erro]="erro()"
        (tocada)="mudou.emit(alternarPosicao(marcadas(), $event))"
      />
    }
  `,
})
export class PosicoesComponent {
  readonly jogo = input.required<JogoComPosicoes>();
  readonly rotulo = input.required<string>();
  readonly marcadas = input.required<readonly Posicao[]>();
  readonly erro = input<string | null>(null);

  readonly mudou = output<Posicao[]>();

  protected readonly opcoes = computed(() =>
    posicoesPossiveis(this.jogo()).map((valor) => ({ valor, nome: NOME_DA_POSICAO[valor] })),
  );
  protected readonly alternarPosicao = alternarPosicao;
}
