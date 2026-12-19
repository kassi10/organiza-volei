import { Component, computed, inject, input } from '@angular/core';
import { EscolhaComponent, SIM_OU_NAO } from '../../compartilhado/escolha/escolha.component';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import { NumeroComponent } from '../../compartilhado/numero/numero.component';
import { instanteDe } from '../../compartilhado/partida/horario';
import { NOME_DA_POSICAO } from '../../compartilhado/partida/nomes';
import { PrazoComponent } from './prazo.component';
import { RascunhoService } from './rascunho.service';
import { alternarPosicao, posicoesPossiveis } from './sugestoes';

@Component({
  selector: 'vk-passo-vagas',
  imports: [EscolhaComponent, NumeroComponent, PrazoComponent],
  template: `
    <div class="dois">
      <vk-numero
        nome="vagas"
        rotulo="Total de vagas"
        [valor]="valores().vagas!"
        [de]="2"
        [ate]="40"
        [erro]="formulario().erroEm('vagas')"
        (mudou)="rascunho.mudar({ vagas: $event })"
      />
      <vk-numero
        nome="minimo"
        rotulo="Mínimo"
        [valor]="valores().minimo!"
        [de]="2"
        [ate]="valores().vagas!"
        [erro]="formulario().erroEm('minimo')"
        (mudou)="rascunho.mudar({ minimo: $event })"
      />
    </div>

    <vk-escolha
      nome="organizadorJoga"
      rotulo="Você vai jogar?"
      [opcoes]="simOuNao"
      [marcadas]="[valores().organizadorJoga]"
      (tocada)="rascunho.mudar({ organizadorJoga: $event })"
    />
    @if (valores().organizadorJoga && posicoes().length > 0) {
      <vk-escolha
        nome="posicoes"
        rotulo="Sua posição"
        dica="Marque uma ou mais."
        [opcoes]="posicoes()"
        [marcadas]="valores().posicoes"
        [erro]="formulario().erroEm('posicoes')"
        (tocada)="rascunho.mudar({ posicoes: alternarPosicao(valores().posicoes, $event) })"
      />
    }

    <vk-prazo
      nome="prazoParaFechar"
      [rotulo]="
        valores().temQuadra
          ? 'Até quando você precisa decidir se mantém a quadra?'
          : 'Até quando você precisa saber se o time fecha?'
      "
      [dica]="
        valores().temQuadra
          ? 'Escolha um horário antes do limite para cancelar a quadra sem pagar.'
          : 'Deixe tempo para reservar a quadra depois que o time fechar.'
      "
      [erro]="formulario().erroEm('prazoParaFechar')"
      [valor]="valores().prazoParaFechar"
      [inicio]="inicio()"
      [agora]="rascunho.agora()"
      (mudou)="rascunho.mudar({ prazoParaFechar: $event })"
    />
    <vk-prazo
      nome="prazoParaDesistir"
      rotulo="Até quando os jogadores podem desistir sem ficar registrados como desistência tardia?"
      [erro]="formulario().erroEm('prazoParaDesistir')"
      [valor]="valores().prazoParaDesistir"
      [inicio]="inicio()"
      [agora]="rascunho.agora()"
      (mudou)="rascunho.mudar({ prazoParaDesistir: $event })"
    />
  `,
  styleUrl: './passo.scss',
})
export class PassoVagasComponent {
  protected readonly rascunho = inject(RascunhoService);
  readonly formulario = input.required<Formulario>();

  /** As vagas e o mínimo já estão aqui: este passo só abre com o passo do jogo completo. */
  protected readonly valores = this.rascunho.valores;
  protected readonly inicio = computed(() => instanteDe(this.valores().data, this.valores().hora));
  protected readonly posicoes = computed(() => {
    const { jeitoDeJogar, usaLibero } = this.valores();
    return posicoesPossiveis(jeitoDeJogar, usaLibero ?? false).map((valor) => ({
      valor,
      nome: NOME_DA_POSICAO[valor],
    }));
  });

  protected readonly simOuNao = SIM_OU_NAO;
  protected readonly alternarPosicao = alternarPosicao;
}
