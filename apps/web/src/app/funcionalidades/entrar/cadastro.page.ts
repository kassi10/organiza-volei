import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BotaoComponent } from '../../compartilhado/botao/botao.component';
import { CampoComponent } from '../../compartilhado/campo/campo.component';
import { EntradaDirective } from '../../compartilhado/campo/entrada.directive';
import { ErroComponent } from '../../compartilhado/erro/erro.component';
import { Formulario } from '../../compartilhado/formulario/formulario';
import { TelaComponent } from '../../compartilhado/tela/tela.component';
import { ApiService } from '../../nucleo/api/api.service';
import { VERSAO_DOS_TERMOS } from '../termos/versao';
import { LoginEmAndamentoService } from './login-em-andamento.service';

interface DadosDigitados {
  nome: string;
  telefone: string;
  dia: string;
  mes: string;
  ano: string;
  altura: string;
  aceite: boolean;
}

@Component({
  selector: 'vk-cadastro',
  imports: [
    BotaoComponent,
    CampoComponent,
    EntradaDirective,
    ErroComponent,
    RouterLink,
    TelaComponent,
  ],
  template: `
    <vk-tela semMenu voltarPara="/entrar">
      <h1>Falta pouco</h1>
      <p class="apoio">Só na primeira vez. Depois você entra direto.</p>

      <form
        novalidate
        (submit)="
          $event.preventDefault();
          criar({
            nome: nome.value,
            telefone: telefone.value,
            dia: dia.value,
            mes: mes.value,
            ano: ano.value,
            altura: altura.value,
            aceite: aceite.checked,
          })
        "
      >
        <vk-campo nome="nome" rotulo="Nome" [erro]="formulario.erroEm('nome')">
          <input
            #nome
            vkEntrada
            type="text"
            name="name"
            autocomplete="name"
            [value]="cadastro.nomeSugerido ?? ''"
          />
        </vk-campo>

        <vk-campo
          nome="telefone"
          rotulo="WhatsApp"
          dica="Só os organizadores dos seus jogos veem seu número."
          [erro]="formulario.erroEm('telefone')"
        >
          <input
            #telefone
            vkEntrada
            type="tel"
            name="tel"
            autocomplete="tel"
            placeholder="(49) 99999-9999"
          />
        </vk-campo>

        <fieldset [attr.aria-describedby]="formulario.erroEm('dia') ? 'nascimento-erro' : null">
          <legend>Data de nascimento</legend>
          <div class="data">
            <div>
              <input
                #dia
                vkEntrada
                nome="dia"
                inputmode="numeric"
                autocomplete="bday-day"
                maxlength="2"
                [invalida]="formulario.erroEm('dia') !== null"
              />
              <label for="dia">dia</label>
            </div>
            <div>
              <input
                #mes
                vkEntrada
                nome="mes"
                inputmode="numeric"
                autocomplete="bday-month"
                maxlength="2"
                [invalida]="formulario.erroEm('dia') !== null"
              />
              <label for="mes">mês</label>
            </div>
            <div class="ano">
              <input
                #ano
                vkEntrada
                nome="ano"
                inputmode="numeric"
                autocomplete="bday-year"
                maxlength="4"
                [invalida]="formulario.erroEm('dia') !== null"
              />
              <label for="ano">ano</label>
            </div>
          </div>
          @if (formulario.erroEm('dia'); as mensagem) {
            <vk-erro id="nascimento-erro">{{ mensagem }}</vk-erro>
          }
        </fieldset>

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
          />
          m
        </vk-campo>

        <div class="aceite">
          <input #aceite id="aceite" type="checkbox" />
          <label for="aceite">
            Li e aceito os <a routerLink="/termos" target="_blank">termos de uso</a> e a
            <a routerLink="/privacidade" target="_blank">política de privacidade</a>
          </label>
        </div>

        @if (formulario.erroEm('aceite') ?? formulario.erroEm('geral'); as mensagem) {
          <vk-erro>{{ mensagem }}</vk-erro>
        }
        <button vkBotao type="submit" [ocupado]="formulario.ocupado()">Criar conta</button>
      </form>
    </vk-tela>
  `,
  styleUrl: '../../compartilhado/formulario/formulario.scss',
})
export class CadastroPage {
  private readonly api = inject(ApiService);
  private readonly login = inject(LoginEmAndamentoService);

  /** A rota só abre com o cadastro pendente. */
  protected readonly cadastro = this.login.cadastro()!;
  protected readonly formulario = new Formulario();

  protected async criar(dados: DadosDigitados): Promise<void> {
    if (!dados.aceite) {
      this.formulario.mostrarErro('aceite', 'Para criar a conta, aceite os termos e a política.');
      return;
    }
    await this.formulario.enviar(async () => {
      const resposta = await this.api.cadastrar({
        tokenDeCadastro: this.cadastro.token,
        nome: dados.nome,
        telefone: dados.telefone,
        dataDeNascimento: [dados.ano, doisDigitos(dados.mes), doisDigitos(dados.dia)].join('-'),
        altura: dados.altura,
        versaoDosTermos: VERSAO_DOS_TERMOS,
      });
      await this.login.concluir(resposta);
    });
  }
}

function doisDigitos(numero: string): string {
  return numero.trim().padStart(2, '0');
}
