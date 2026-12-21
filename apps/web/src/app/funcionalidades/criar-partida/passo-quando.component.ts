import { Component, computed, inject, input } from '@angular/core';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import {
  EscolhaComponent,
  type Opcao,
  SIM_OU_NAO,
} from '../../compartilhado/escolha/escolha.component';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import { diaEmChapeco } from '../../compartilhado/partida/horario';
import { RascunhoService } from './rascunho.service';

@Component({
  selector: 'vk-passo-quando',
  imports: [CampoComponent, EntradaDirective, ErroComponent, EscolhaComponent],
  template: `
    <div>
      <div class="dois">
        <vk-campo nome="data" rotulo="Data">
          <input
            #data
            vkEntrada
            type="date"
            [min]="hoje()"
            [invalida]="formulario().erroEm('data') !== null"
            [value]="valores().data"
            (input)="rascunho.mudar({ data: data.value })"
          />
        </vk-campo>
        <vk-campo nome="hora" rotulo="Início">
          <input
            #hora
            vkEntrada
            type="time"
            [invalida]="formulario().erroEm('data') !== null"
            [value]="valores().hora"
            (input)="rascunho.mudar({ hora: hora.value })"
          />
        </vk-campo>
      </div>
      @if (formulario().erroEm('data'); as mensagem) {
        <vk-erro class="de-dois">{{ mensagem }}</vk-erro>
      }
    </div>

    <vk-escolha
      nome="duracao"
      rotulo="Duração"
      [opcoes]="duracoes"
      [marcadas]="[valores().outraDuracao ? outra : valores().duracaoMin]"
      (tocada)="mudarDuracao($event)"
    />
    @if (valores().outraDuracao) {
      <vk-campo nome="minutos" rotulo="Duração em minutos" [erro]="formulario().erroEm('minutos')">
        <input
          #minutos
          vkEntrada
          class="curta"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          maxlength="3"
          placeholder="150"
          [value]="valores().duracaoMin ?? ''"
          (input)="rascunho.mudar({ duracaoMin: lerMinutos(minutos.value) })"
        />
      </vk-campo>
    }

    <vk-escolha
      nome="temQuadra"
      rotulo="Já tem quadra reservada?"
      dica="Se ainda não tem, a partida fica com local a definir."
      [opcoes]="simOuNao"
      [marcadas]="[valores().temQuadra]"
      [erro]="formulario().erroEm('temQuadra')"
      (tocada)="rascunho.mudar({ temQuadra: $event })"
    />
    @if (valores().temQuadra) {
      <vk-campo nome="quadra" rotulo="Nome da quadra" [erro]="formulario().erroEm('quadra')">
        <input
          #quadra
          vkEntrada
          type="text"
          autocomplete="off"
          maxlength="80"
          [value]="valores().quadra"
          (input)="rascunho.mudar({ quadra: quadra.value })"
        />
      </vk-campo>
      <vk-campo nome="endereco" rotulo="Endereço" opcional>
        <input
          #endereco
          vkEntrada
          type="text"
          autocomplete="off"
          maxlength="200"
          [value]="valores().endereco"
          (input)="rascunho.mudar({ endereco: endereco.value })"
        />
      </vk-campo>
    }
  `,
  styleUrl: './passo.scss',
})
export class PassoQuandoComponent {
  protected readonly rascunho = inject(RascunhoService);
  readonly formulario = input.required<Formulario>();

  protected readonly valores = this.rascunho.valores;
  protected readonly hoje = computed(() => diaEmChapeco(this.rascunho.agora()));

  /** Nenhuma duração tem 0 minutos. */
  protected readonly outra = 0;
  protected readonly duracoes: Opcao<number>[] = [
    { valor: 60, nome: '1h' },
    { valor: 90, nome: '1h30' },
    { valor: 120, nome: '2h' },
    { valor: 180, nome: '3h' },
    { valor: this.outra, nome: 'Outra' },
  ];
  protected readonly simOuNao = SIM_OU_NAO;

  protected mudarDuracao(duracao: number): void {
    this.rascunho.mudar(
      duracao === this.outra
        ? { duracaoMin: null, outraDuracao: true }
        : { duracaoMin: duracao, outraDuracao: false },
    );
  }

  protected lerMinutos(texto: string): number | null {
    return /^\d+$/.test(texto) ? Number(texto) : null;
  }
}
