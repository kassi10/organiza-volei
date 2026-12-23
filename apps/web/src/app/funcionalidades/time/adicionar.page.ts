import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, DestroyRef, inject, input, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PessoaAchada } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { CopiarComponent } from '../../compartilhado/copiar/copiar.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { formatarDia } from '../../compartilhado/partida/horario';
import { copiarLinkDa } from '../../compartilhado/partida/link';
import { textoDasVagas, vagasParaNovos } from '../../compartilhado/partida/nomes';
import { VoltaParaAPartida } from '../../compartilhado/partida/volta-para-a-partida';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { codigoDe } from '../../nucleo/api/erro-da-api';
import { impedimentoPara, type Papel } from './pode-adicionar';

/** O tempo sem digitar que conta como "terminou de escrever". */
const PAUSA_MS = 400;

const LUGAR: Record<NonNullable<PessoaAchada['lugar']>, string> = {
  confirmado: 'Já está na partida',
  convidado: 'Já foi chamado',
  pendente: 'Pediu para participar',
  espera: 'Na lista de espera',
};

/** O admin procura quem chamar: vários fixos, ou um co-organizador (documento 04, seção 5.2). */
@Component({
  selector: 'vk-adicionar',
  imports: [
    BotaoComponent,
    CampoComponent,
    CopiarComponent,
    EntradaDirective,
    ErroComponent,
    NgTemplateOutlet,
    RouterLink,
    TelaComponent,
  ],
  template: `
    <vk-tela [fecha]="volta.veioDaPartida()" [voltarPara]="volta.rota()">
      <h1>{{ deFixos() ? 'Adicionar fixos' : 'Adicionar co-organizador' }}</h1>
      @if (impedimento(); as motivo) {
        <p>{{ motivo }}</p>
        <a vkBotao secundario [routerLink]="volta.rota()" replaceUrl>Ver a partida</a>
      } @else if (partida.dados(); as jogo) {
        <p class="apoio">
          @if (deFixos()) {
            Cada convite já guarda uma vaga. A pessoa recebe um aviso e responde na página da
            partida.
            <strong>Há {{ textoDasVagas(vagasParaNovos(jogo)) }}.</strong>
          } @else {
            Quem organiza com você responde os pedidos e chama os fixos, mesmo sem jogar.
          }
        </p>
        <form novalidate (submit)="$event.preventDefault(); procurar(campo.value)">
          <vk-campo
            nome="busca"
            rotulo="Nome ou telefone"
            dica="Pelo nome, aparece quem já esteve numa partida com você ou pediu para entrar nesta. Pelo telefone com DDD, qualquer pessoa cadastrada."
          >
            <input
              #campo
              vkEntrada
              type="search"
              autocomplete="off"
              enterkeyhint="search"
              maxlength="60"
              (input)="digitou(campo.value)"
            />
          </vk-campo>
        </form>

        @if (busca.dados(); as resultado) {
          <h2 role="status">{{ titulo() }}</h2>
          @if (resultado.achadas.length > 0) {
            <ul class="pessoas">
              @for (pessoa of resultado.achadas; track pessoa.pessoa) {
                <li>
                  <ng-container [ngTemplateOutlet]="linha" [ngTemplateOutletContext]="{ pessoa }" />
                </li>
              }
            </ul>
          } @else {
            <p class="apoio">
              {{
                resultado.texto
                  ? 'Se a pessoa ainda não tem conta, peça para ela se cadastrar pelo link da partida.'
                  : 'Quem entrar numa partida com você vai aparecer aqui. Por enquanto, procure pelo telefone, ou peça para a pessoa se cadastrar pelo link da partida.'
              }}
            </p>
            <vk-copiar [textos]="link()" />
          }
        } @else if (busca.falha(); as falha) {
          <vk-erro>{{ falha.mensagem }}</vk-erro>
          <button vkBotao secundario type="button" (click)="busca.carregar()">
            Tentar de novo
          </button>
        } @else {
          <p class="apoio" role="status">Carregando</p>
        }

        @if (marcadasDeAntes().length > 0) {
          <h2>Já marcadas</h2>
          <ul class="pessoas">
            @for (pessoa of marcadasDeAntes(); track pessoa.pessoa) {
              <li>
                <ng-container [ngTemplateOutlet]="linha" [ngTemplateOutletContext]="{ pessoa }" />
              </li>
            }
          </ul>
        }

        @if (deFixos() || formulario.erroEm('geral')) {
          <div class="pe">
            @if (formulario.erroEm('geral'); as mensagem) {
              <vk-erro>{{ mensagem }}</vk-erro>
            }
            @if (deFixos()) {
              <button
                vkBotao
                type="button"
                [ocupado]="formulario.ocupado() || marcadas().size === 0"
                (click)="convidar()"
              >
                Convidar ({{ marcadas().size }})
              </button>
            }
          </div>
        }
      } @else if (partida.falha(); as falha) {
        <vk-erro>{{ falha.mensagem }}</vk-erro>
        <button vkBotao secundario type="button" (click)="abrir()">Tentar de novo</button>
      } @else {
        <p class="apoio" role="status">Carregando</p>
      }
    </vk-tela>

    <ng-template #linha let-pessoa="pessoa">
      @if (deFixos() && !pessoa.lugar) {
        <label>
          <input
            type="checkbox"
            [attr.aria-label]="'Marcar ' + pessoa.nome"
            [checked]="marcadas().has(pessoa.pessoa)"
            [disabled]="lotou() && !marcadas().has(pessoa.pessoa)"
            (change)="alternar(pessoa)"
          />
          <ng-container [ngTemplateOutlet]="dados" [ngTemplateOutletContext]="{ pessoa }" />
        </label>
      } @else {
        <ng-container [ngTemplateOutlet]="dados" [ngTemplateOutletContext]="{ pessoa }" />
        @if (!deFixos() && !pessoa.admin) {
          <button
            vkBotao
            secundario
            type="button"
            [attr.aria-label]="'Adicionar ' + pessoa.nome"
            [ocupado]="formulario.ocupado()"
            (click)="adicionar(pessoa)"
          >
            Adicionar
          </button>
        }
      }
    </ng-template>
    <ng-template #dados let-pessoa="pessoa">
      <span class="dados">
        <strong>{{ pessoa.nome }}{{ pessoa.eu ? ' (você)' : '' }}</strong>
        <span class="leve">{{ detalheDe(pessoa) }}</span>
      </span>
    </ng-template>
  `,
  styleUrls: [
    '../../compartilhado/formulario/formulario.scss',
    '../../compartilhado/tela/pe.scss',
    './adicionar.page.scss',
  ],
})
export class AdicionarPage implements OnInit {
  private readonly api = inject(ApiService);

  /** Vem do endereço: /p/abcde23456/fixos. */
  readonly codigo = input.required<string>();
  /** Vem da rota. */
  readonly papel = input.required<Papel>();

  private texto = '';
  private espera?: ReturnType<typeof setTimeout>;

  protected readonly volta = new VoltaParaAPartida(this.codigo);
  protected readonly partida = new Carregamento(() => this.api.verPartida(this.codigo()));
  /** O texto vem junto, para o título falar sempre da lista que está na tela. */
  protected readonly busca = new Carregamento(async () => {
    const texto = this.texto;
    return { texto, achadas: await this.api.buscarPessoas(this.codigo(), texto) };
  });
  protected readonly formulario = new Formulario();
  /** Continuam marcadas quando a pessoa procura outro nome. */
  protected readonly marcadas = signal<ReadonlyMap<string, PessoaAchada>>(new Map());

  protected readonly deFixos = computed(() => this.papel() === 'fixo');
  protected readonly impedimento = computed(() => {
    const partida = this.partida.dados();
    return partida && impedimentoPara(this.papel(), partida);
  });
  protected readonly lotou = computed(
    () => this.marcadas().size >= vagasParaNovos(this.partida.dados()!),
  );
  protected readonly marcadasDeAntes = computed(() => {
    const naLista = new Set(this.busca.dados()?.achadas.map(({ pessoa }) => pessoa));
    return [...this.marcadas().values()].filter(({ pessoa }) => !naLista.has(pessoa));
  });
  protected readonly titulo = computed(() => {
    const { texto, achadas } = this.busca.dados()!;
    if (!texto) {
      return achadas.length > 0 ? 'Pessoas das suas partidas' : 'Ninguém para mostrar ainda';
    }
    if (achadas.length === 0) {
      return 'Ninguém encontrado';
    }
    return achadas.length === 1 ? '1 pessoa encontrada' : `${achadas.length} pessoas encontradas`;
  });
  protected readonly link = computed(() => [copiarLinkDa(this.codigo())]);

  protected readonly textoDasVagas = textoDasVagas;
  protected readonly vagasParaNovos = vagasParaNovos;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.espera));
  }

  ngOnInit(): void {
    void this.abrir();
  }

  protected async abrir(): Promise<void> {
    await this.partida.carregar();
    if (this.partida.dados() && !this.impedimento()) {
      await this.busca.carregar();
    }
  }

  protected digitou(texto: string): void {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.procurar(texto), PAUSA_MS);
  }

  protected procurar(texto: string): void {
    clearTimeout(this.espera);
    const novo = texto.trim();
    // A pausa e o botão de buscar mandam o mesmo texto, e cada telefone conta no limite (D-106).
    if (novo === this.texto && !this.busca.falha()) {
      return;
    }
    this.texto = novo;
    void this.busca.carregar();
  }

  protected detalheDe({ lugar, admin, ultimoJogo }: PessoaAchada): string {
    if (this.deFixos() && lugar) {
      return LUGAR[lugar];
    }
    if (!this.deFixos() && admin) {
      return 'Já organiza';
    }
    return ultimoJogo ? `Último jogo juntos: ${formatarDia(ultimoJogo)}` : '';
  }

  protected alternar(pessoa: PessoaAchada): void {
    const marcadas = new Map(this.marcadas());
    if (!marcadas.delete(pessoa.pessoa)) {
      marcadas.set(pessoa.pessoa, pessoa);
    }
    this.marcadas.set(marcadas);
  }

  protected convidar(): Promise<void> {
    return this.enviar(() => this.api.convidar(this.codigo(), [...this.marcadas().keys()]));
  }

  protected adicionar({ pessoa }: PessoaAchada): Promise<void> {
    return this.enviar(() => this.api.adicionarCoOrganizador(this.codigo(), pessoa));
  }

  private enviar(acao: () => Promise<unknown>): Promise<void> {
    return this.formulario.enviar(async () => {
      try {
        await acao();
      } catch (erro) {
        if (codigoDe(erro)) {
          void this.atualizar();
        }
        throw erro;
      }
      await this.volta.ir();
    });
  }

  /** Alguém mexeu na partida antes: traz as vagas de agora, e desmarca quem já entrou. */
  private async atualizar(): Promise<void> {
    await Promise.all([this.partida.carregar(), this.busca.carregar()]);
    const entraram = new Set(
      this.busca
        .dados()
        ?.achadas.filter(({ lugar }) => lugar)
        .map(({ pessoa }) => pessoa),
    );
    this.marcadas.update(
      (marcadas) => new Map([...marcadas].filter(([pessoa]) => !entraram.has(pessoa))),
    );
  }
}
