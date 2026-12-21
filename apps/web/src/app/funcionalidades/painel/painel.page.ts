import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Painel } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { mensagemDe } from '../../nucleo/api/erro-da-api';
import { SessaoService } from '../../nucleo/sessao/sessao.service';
import { comparacao, contar } from './textos';

/**
 * Os números do app, só para o root (RN-119 e D-120). Quem confere se é root é a tela, e não um
 * guard: a API pode levar um minuto para acordar, e a tela mostra que está carregando.
 */
@Component({
  selector: 'vk-painel',
  imports: [BotaoComponent, ErroComponent, TelaComponent],
  template: `
    <vk-tela voltarPara="/perfil">
      <h1>Painel</h1>
      @if (painel(); as painel) {
        <dl>
          <div>
            <dt>Cadastros</dt>
            <dd>
              {{ painel.cadastros.total }} · +{{ painel.cadastros.novos.semana }} na semana
              <span class="comparacao">{{ comparacao(painel.cadastros.novos) }}</span>
            </dd>
          </div>
          <div>
            <dt>Ativos</dt>
            <dd>
              {{ painel.ativos.semana }} na semana · {{ painel.ativos.mes }} no mês
              <span class="apoio">Quem entrou logado.</span>
            </dd>
          </div>
          <div>
            <dt>Jogos agora</dt>
            <dd>
              {{ contar(painel.jogosAgora.abertos, 'aberto', 'abertos') }} ·
              {{ contar(painel.jogosAgora.confirmados, 'confirmado', 'confirmados') }} ·
              {{ painel.jogosAgora.aguardando }} aguardando
            </dd>
          </div>
          <div>
            <dt>Jogos criados</dt>
            <dd>
              {{ painel.jogosCriados.semana }} na semana
              <span class="comparacao">{{ comparacao(painel.jogosCriados) }}</span>
            </dd>
          </div>
          <div>
            <dt>Organizadores</dt>
            <dd>
              {{ painel.organizadores.recorrentes }} de {{ painel.organizadores.total }}
              {{ painel.organizadores.recorrentes === 1 ? 'criou' : 'criaram' }} mais de uma
            </dd>
          </div>
          <div>
            <dt>Pedidos</dt>
            <dd>
              {{ contar(painel.pedidos.feitos.semana, 'feito', 'feitos') }}
              <span class="comparacao">{{ comparacao(painel.pedidos.feitos) }}</span>
              · {{ contar(painel.pedidos.aprovados.semana, 'aprovado', 'aprovados') }}
              <span class="comparacao">{{ comparacao(painel.pedidos.aprovados) }}</span>
            </dd>
          </div>
        </dl>
        <p class="apoio">Semana: os últimos 7 dias. As setas comparam com os 7 dias anteriores.</p>
      } @else if (falha(); as mensagem) {
        <vk-erro>{{ mensagem }}</vk-erro>
        <button vkBotao secundario type="button" (click)="carregar()">Tentar de novo</button>
      } @else {
        <p class="apoio" role="status">Carregando</p>
      }
    </vk-tela>
  `,
  styleUrl: './painel.page.scss',
})
export class PainelPage {
  private readonly api = inject(ApiService);
  private readonly sessao = inject(SessaoService);
  private readonly router = inject(Router);

  protected readonly painel = signal<Painel | null>(null);
  protected readonly falha = signal<string | null>(null);

  protected readonly comparacao = comparacao;
  protected readonly contar = contar;

  constructor() {
    void this.carregar();
  }

  protected async carregar(): Promise<void> {
    this.falha.set(null);
    if (!this.sessao.pessoa()) {
      // Sem conexão para saber quem é, o Perfil mostra o erro e deixa tentar de novo.
      await this.sessao.iniciar().catch(() => undefined);
    }
    if (!this.sessao.pessoa()?.root) {
      await this.router.navigateByUrl('/perfil', { replaceUrl: true });
      return;
    }
    try {
      this.painel.set(await this.api.painel());
    } catch (erro) {
      this.falha.set(mensagemDe(erro));
    }
  }
}
