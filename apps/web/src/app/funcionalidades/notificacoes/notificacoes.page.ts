import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { Carregamento } from '../../compartilhado/carregamento/carregamento';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { formatarQuando } from '../../compartilhado/partida/horario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { SinoService } from '../../nucleo/sessao/sino.service';

/** As últimas notificações (RN-133). Abrir a lista marca como lidas as que ela mostra. */
@Component({
  selector: 'vk-notificacoes',
  imports: [BotaoComponent, ErroComponent, RouterLink, TelaComponent],
  template: `
    <vk-tela fecha voltarPara="/jogos">
      <h1>Notificações</h1>
      @if (lista.dados(); as notificacoes) {
        <ul>
          @for (uma of notificacoes; track uma.id) {
            <li>
              <a [routerLink]="uma.rota" [class.nova]="uma.nova">
                <span class="titulo">
                  {{ uma.titulo }}
                  @if (uma.nova) {
                    <span class="marca">Nova</span>
                  }
                </span>
                <span>{{ uma.jogo }}</span>
                <span class="leve">{{ formatarQuando(uma.criadaEm) }}</span>
              </a>
            </li>
          } @empty {
            <li class="leve">
              Nada por aqui ainda. Pedidos, convites e mudanças nos seus jogos aparecem aqui.
            </li>
          }
        </ul>
      } @else if (lista.falha(); as falha) {
        <vk-erro>{{ falha.mensagem }}</vk-erro>
        <button vkBotao secundario type="button" (click)="carregar()">Tentar de novo</button>
      } @else {
        <p class="leve" role="status">Carregando</p>
      }
    </vk-tela>
  `,
  styles: `
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    li {
      border-bottom: 1px solid var(--vk-linha);
    }

    a {
      color: inherit;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
      margin: 0 -0.625rem;
      padding: 0.75rem 0.625rem;
      text-decoration: none;
    }

    .nova {
      background: var(--vk-azul-claro);
      border-radius: 0.625rem;

      .titulo {
        font-weight: 700;
      }
    }

    .titulo {
      align-items: center;
      display: flex;
      font-weight: 500;
      gap: 0.5rem;
      justify-content: space-between;
    }

    .marca {
      background: var(--vk-azul);
      border-radius: 999px;
      color: #fff;
      flex: none;
      font-size: 0.75rem;
      line-height: 1;
      padding: 0.25rem 0.5rem;
    }

    .leve {
      color: var(--vk-neutro);
      font-size: 0.9375rem;
    }
  `,
})
export class NotificacoesPage {
  private readonly api = inject(ApiService);
  private readonly sino = inject(SinoService);

  protected readonly lista = new Carregamento(() => this.api.notificacoes());
  protected readonly formatarQuando = formatarQuando;

  constructor() {
    void this.carregar();
  }

  protected async carregar(): Promise<void> {
    await this.lista.carregar();
    const [ultima] = this.lista.dados() ?? [];
    if (this.lista.dados()?.some(({ nova }) => nova)) {
      await this.sino.ler(ultima.criadaEm);
    }
  }
}
