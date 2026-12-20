import { Component, computed, inject, input, output } from '@angular/core';
import type { Prazo } from '@voleka/contratos';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { EscolhaComponent, type Opcao } from '../../compartilhado/escolha/escolha.component';
import type { Formulario } from '../../compartilhado/formulario/formulario';
import {
  formatarDia,
  formatarHorario,
  formatarMomento,
  instanteDe,
} from '../../compartilhado/partida/horario';
import { nomeDoJogo, publicoDoJogo, regrasDoJogo } from '../../compartilhado/partida/nomes';
import { AvisoDoHorarioComponent } from './aviso-do-horario.component';
import { faixaDe, instanteDoPrazo } from './rascunho';
import { RascunhoService } from './rascunho.service';

@Component({
  selector: 'vk-passo-detalhes',
  imports: [AvisoDoHorarioComponent, CampoComponent, EntradaDirective, EscolhaComponent],
  template: `
    <vk-campo
      nome="preco"
      rotulo="Preço médio por pessoa"
      opcional
      [erro]="formulario().erroEm('preco')"
    >
      R$
      <input
        #preco
        vkEntrada
        class="curta"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        maxlength="10"
        [value]="valores().preco"
        (input)="rascunho.mudar({ preco: preco.value })"
      />
    </vk-campo>
    <vk-campo
      nome="orientacoes"
      rotulo="Orientações"
      opcional
      dica="Só quem está confirmado e os organizadores veem."
    >
      <textarea
        #orientacoes
        vkEntrada
        maxlength="1000"
        placeholder="O que levar, onde estacionar, como pagar"
        [value]="valores().orientacoes"
        (input)="rascunho.mudar({ orientacoes: orientacoes.value })"
      ></textarea>
    </vk-campo>
    <vk-escolha
      nome="publica"
      rotulo="Quem encontra a partida?"
      [opcoes]="visibilidades"
      [marcadas]="[valores().publica]"
      (tocada)="rascunho.mudar({ publica: $event })"
    />

    <div>
      <div class="resumo">
        @for (bloco of resumo(); track bloco.titulo) {
          <section>
            <div>
              <h2>{{ bloco.titulo }}</h2>
              @for (linha of bloco.linhas; track $index) {
                <p>{{ linha }}</p>
              }
            </div>
            <button
              type="button"
              [attr.aria-label]="'Alterar ' + bloco.titulo.toLowerCase()"
              (click)="alterar.emit(bloco.passo)"
            >
              Alterar
            </button>
          </section>
        }
      </div>
      <vk-aviso-do-horario />
    </div>
  `,
  styleUrls: ['./passo.scss', './passo-detalhes.component.scss'],
})
export class PassoDetalhesComponent {
  protected readonly rascunho = inject(RascunhoService);
  readonly formulario = input.required<Formulario>();

  /** O passo que a pessoa quer mudar. */
  readonly alterar = output<number>();

  protected readonly valores = this.rascunho.valores;
  protected readonly visibilidades: Opcao<boolean>[] = [
    { valor: true, nome: 'Todos, na lista de jogos' },
    { valor: false, nome: 'Só quem tem o link' },
  ];

  /** Este passo só abre com os outros três completos. */
  protected readonly resumo = computed(() => {
    const valores = this.valores();
    const inicio = instanteDe(valores.data, valores.hora)!;
    const quando = inicio.toISOString();
    const jogo = {
      modalidade: valores.modalidade!,
      formato: valores.formato!,
      categoria: valores.categoria!,
      nivel: faixaDe(valores.niveis),
    };
    const prazo = (prazo: Prazo | null) =>
      formatarMomento(instanteDoPrazo(prazo!, inicio)!.toISOString());

    return [
      {
        passo: 1,
        titulo: 'O jogo',
        linhas: [
          nomeDoJogo(jogo),
          publicoDoJogo(jogo),
          regrasDoJogo(valores)
            .map((regra) => `${regra}.`)
            .join(' '),
          valores.outrasRegras,
        ].filter((linha) => linha.trim()),
      },
      {
        passo: 2,
        titulo: 'Quando e onde',
        linhas: [
          `${formatarDia(quando)}, ${formatarHorario(quando, valores.duracaoMin!)}`,
          ...(valores.temQuadra
            ? [valores.quadra, valores.endereco].filter((linha) => linha.trim())
            : ['Local a definir']),
        ],
      },
      {
        passo: 3,
        titulo: 'Vagas e prazos',
        linhas: [
          `${valores.vagas} vagas, mínimo de ${valores.minimo}. ` +
            (valores.organizadorJoga ? 'Você joga.' : 'Você não joga.'),
          `Fechar o time até ${prazo(valores.prazoParaFechar)}`,
          `Desistir até ${prazo(valores.prazoParaDesistir)}`,
        ],
      },
    ];
  });
}
