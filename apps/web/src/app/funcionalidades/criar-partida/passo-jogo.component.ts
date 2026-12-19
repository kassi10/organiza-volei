import { Component, computed, inject, input } from '@angular/core';
import type { Formato, Modalidade } from '@voleka/contratos';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import {
  EscolhaComponent,
  type Opcao,
  SIM_OU_NAO,
} from '../../compartilhado/escolha/escolha.component';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import {
  NOME_CURTO_DA_MODALIDADE,
  NOME_DA_CATEGORIA,
  NOME_DO_JEITO,
  NOME_DO_NIVEL,
} from '../../compartilhado/partida/nomes';
import { opcoesDe } from '../../compartilhado/escolha/opcoes-de';
import { trocaDeModalidade } from './rascunho';
import { RascunhoService } from './rascunho.service';
import { alternarNivel, FORMATOS, type OpcaoDeNivel, temJeitoDeJogar } from './sugestoes';

@Component({
  selector: 'vk-passo-jogo',
  imports: [CampoComponent, EntradaDirective, EscolhaComponent],
  template: `
    <vk-escolha
      nome="modalidade"
      rotulo="Modalidade"
      [opcoes]="modalidades"
      [marcadas]="[valores().modalidade]"
      [erro]="formulario().erroEm('modalidade')"
      (tocada)="trocarModalidade($event)"
    />
    <vk-escolha
      nome="categoria"
      rotulo="Categoria"
      [opcoes]="categorias"
      [marcadas]="[valores().categoria]"
      [erro]="formulario().erroEm('categoria')"
      (tocada)="rascunho.mudar({ categoria: $event })"
    />
    <vk-escolha
      nome="nivel"
      rotulo="Nível"
      dica="Marque um ou mais. O livre aceita todos."
      [opcoes]="niveis"
      [marcadas]="valores().niveis"
      [erro]="formulario().erroEm('nivel')"
      (tocada)="rascunho.mudar({ niveis: alternarNivel(valores().niveis, $event) })"
    />
    @if (valores().formato; as formato) {
      <vk-escolha
        nome="formato"
        rotulo="Formato"
        [opcoes]="formatos()"
        [marcadas]="[formato]"
        (tocada)="rascunho.mudar({ formato: $event })"
      />
    }
    @if (temJeito()) {
      <vk-escolha
        nome="jeitoDeJogar"
        rotulo="Jeito de jogar"
        [opcoes]="jeitos"
        [marcadas]="[valores().jeitoDeJogar]"
        [erro]="formulario().erroEm('jeitoDeJogar')"
        (tocada)="rascunho.mudar({ jeitoDeJogar: $event })"
      />
    }
    @if (valores().bloqueioContaToque !== null) {
      <div class="dois">
        <vk-escolha
          nome="bloqueioContaToque"
          rotulo="Bloqueio conta toque?"
          [opcoes]="simOuNao"
          [marcadas]="[valores().bloqueioContaToque]"
          (tocada)="rascunho.mudar({ bloqueioContaToque: $event })"
        />
        @if (valores().usaLibero !== null) {
          <vk-escolha
            nome="usaLibero"
            rotulo="Usa líbero?"
            [opcoes]="simOuNao"
            [marcadas]="[valores().usaLibero]"
            (tocada)="rascunho.mudar({ usaLibero: $event })"
          />
        }
      </div>
    }
    <vk-campo nome="outrasRegras" rotulo="Outras regras" opcional>
      <input
        #outrasRegras
        vkEntrada
        type="text"
        autocomplete="off"
        maxlength="500"
        placeholder="Ex.: 3 sets de 25"
        [value]="valores().outrasRegras"
        (input)="rascunho.mudar({ outrasRegras: outrasRegras.value })"
      />
    </vk-campo>
  `,
  styleUrl: './passo.scss',
})
export class PassoJogoComponent {
  protected readonly rascunho = inject(RascunhoService);
  readonly formulario = input.required<Formulario>();

  protected readonly valores = this.rascunho.valores;
  protected readonly formatos = computed<Opcao<Formato>[]>(() => {
    const { modalidade } = this.valores();
    return modalidade ? FORMATOS[modalidade].map((valor) => ({ valor, nome: valor })) : [];
  });
  protected readonly temJeito = computed(() => {
    const { modalidade, formato } = this.valores();
    return modalidade !== null && formato !== null && temJeitoDeJogar(modalidade, formato);
  });

  protected readonly modalidades = opcoesDe(NOME_CURTO_DA_MODALIDADE);
  protected readonly categorias = opcoesDe(NOME_DA_CATEGORIA);
  protected readonly niveis = opcoesDe<OpcaoDeNivel>({ livre: 'Livre', ...NOME_DO_NIVEL });
  protected readonly jeitos = opcoesDe(NOME_DO_JEITO);
  protected readonly simOuNao = SIM_OU_NAO;

  protected readonly alternarNivel = alternarNivel;

  /** Tocar na que já está marcada não pode apagar o resto. */
  protected trocarModalidade(modalidade: Modalidade): void {
    if (modalidade !== this.valores().modalidade) {
      this.rascunho.mudar(trocaDeModalidade(modalidade));
    }
  }
}
