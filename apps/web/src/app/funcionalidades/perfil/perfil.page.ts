import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { EdicaoDoPerfil } from '@voleka/contratos';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { formatarAltura, formatarData, formatarTelefone } from '../../compartilhado/formatos';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { ApiService } from '../../nucleo/api/api.service';
import { mensagemDe } from '../../nucleo/api/erro-da-api';
import { SessaoService } from '../../nucleo/sessao/sessao.service';
import { NotificacoesComponent } from './notificacoes.component';

@Component({
  selector: 'vk-perfil',
  imports: [
    BotaoComponent,
    CampoComponent,
    EntradaDirective,
    ErroComponent,
    NotificacoesComponent,
    RouterLink,
  ],
  template: `
    @if (pessoa(); as pessoa) {
      @if (editando()) {
        <h1>Editar perfil</h1>
        <form
          novalidate
          (submit)="
            $event.preventDefault();
            salvar({ nome: nome.value, telefone: telefone.value, altura: altura.value })
          "
        >
          <vk-campo nome="nome" rotulo="Nome" [erro]="formulario.erroEm('nome')">
            <input #nome vkEntrada type="text" autocomplete="name" [value]="pessoa.nome" />
          </vk-campo>
          <vk-campo nome="telefone" rotulo="WhatsApp" [erro]="formulario.erroEm('telefone')">
            <input
              #telefone
              vkEntrada
              type="tel"
              autocomplete="tel"
              [value]="formatarTelefone(pessoa.telefone)"
            />
          </vk-campo>
          <vk-campo
            nome="altura"
            rotulo="Altura"
            [opcional]="true"
            [erro]="formulario.erroEm('altura')"
          >
            <input
              #altura
              vkEntrada
              class="curta"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              placeholder="1,78"
              [value]="pessoa.alturaCm ? formatarAltura(pessoa.alturaCm) : ''"
            />
            m
          </vk-campo>
          @if (formulario.erroEm('geral'); as mensagem) {
            <vk-erro>{{ mensagem }}</vk-erro>
          }
          <div class="lado-a-lado">
            <button
              vkBotao
              secundario
              type="button"
              [ocupado]="formulario.ocupado()"
              (click)="editando.set(false)"
            >
              Cancelar
            </button>
            <button vkBotao type="submit" [ocupado]="formulario.ocupado()">Salvar</button>
          </div>
        </form>
        <p class="apoio">O e-mail vem do login, e a data de nascimento não pode ser mudada.</p>
      } @else {
        <div class="titulo">
          <h1>{{ pessoa.nome }}</h1>
          @if (pessoa.root) {
            <span class="root">root</span>
          }
        </div>
        <dl>
          <div>
            <dt>WhatsApp</dt>
            <dd>{{ formatarTelefone(pessoa.telefone) }}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{{ pessoa.email }}</dd>
          </div>
          <div>
            <dt>Data de nascimento</dt>
            <dd>{{ formatarData(pessoa.dataDeNascimento) }}</dd>
          </div>
          <div>
            <dt>Altura</dt>
            <dd>
              {{ pessoa.alturaCm ? formatarAltura(pessoa.alturaCm) + ' m' : 'Não informada' }}
            </dd>
          </div>
        </dl>
        <button vkBotao secundario type="button" (click)="editar()">Editar</button>
        @if (pessoa.root) {
          <a vkBotao secundario class="painel" routerLink="/painel">Painel</a>
        }
        <vk-notificacoes />
      }
    } @else if (falha(); as mensagem) {
      <h1>Perfil</h1>
      <vk-erro>{{ mensagem }}</vk-erro>
      <button vkBotao secundario type="button" (click)="carregar()">Tentar de novo</button>
    } @else {
      <h1>Perfil</h1>
      <p class="apoio" role="status">Carregando</p>
    }

    @if (!editando()) {
      <div class="rodape">
        <div class="links">
          <a routerLink="/termos">Termos de uso</a>
          <a routerLink="/privacidade">Política de privacidade</a>
        </div>
        <button vkBotao secundario type="button" (click)="sair()">Sair</button>
      </div>
    }
  `,
  styleUrls: ['../../compartilhado/formulario/formulario.scss', './perfil.page.scss'],
})
export class PerfilPage {
  private readonly api = inject(ApiService);
  private readonly sessao = inject(SessaoService);
  private readonly router = inject(Router);

  protected readonly pessoa = this.sessao.pessoa;
  protected readonly falha = signal<string | null>(null);
  protected readonly editando = signal(false);
  protected readonly formulario = new Formulario();

  protected readonly formatarAltura = formatarAltura;
  protected readonly formatarData = formatarData;
  protected readonly formatarTelefone = formatarTelefone;

  constructor() {
    if (!this.pessoa()) {
      void this.carregar();
    }
  }

  protected async carregar(): Promise<void> {
    this.falha.set(null);
    try {
      await this.sessao.iniciar();
    } catch (erro) {
      this.falha.set(mensagemDe(erro));
    }
  }

  protected editar(): void {
    this.formulario.limpar();
    this.editando.set(true);
  }

  protected async salvar(dados: EdicaoDoPerfil): Promise<void> {
    await this.formulario.enviar(async () => {
      this.sessao.atualizar(await this.api.editarPerfil(dados));
      this.editando.set(false);
    });
  }

  protected async sair(): Promise<void> {
    void this.sessao.sair();
    await this.router.navigateByUrl('/jogos');
  }
}
