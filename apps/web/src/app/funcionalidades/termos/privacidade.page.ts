import { Component } from '@angular/core';
import { SituacaoComponent } from '../../compartilhado/situacao/situacao.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';

@Component({
  selector: 'vk-privacidade',
  imports: [SituacaoComponent, TelaComponent],
  template: `
    <vk-tela fecha semMenu>
      <h1>Política de privacidade</h1>
      <vk-situacao tom="atencao">Versão de teste</vk-situacao>

      <h2>O que guardamos</h2>
      <p>Nome, e-mail, WhatsApp, data de nascimento e, se você quiser, sua altura.</p>

      <p class="mais">
        Quando você pede um código por e-mail, guardamos por 24 horas um registro embaralhado do seu
        endereço de internet (IP), para evitar abuso.
      </p>

      <p class="mais">
        Se você permitir notificações, guardamos o endereço que o navegador dá ao seu aparelho, até
        você sair da conta nele.
      </p>

      <p class="mais">
        Se você desistir de uma partida depois do prazo, guardamos a data e o motivo, se você quiser
        escrever. Só você e os organizadores das partidas em que pedir para entrar podem ver.
      </p>

      <p class="mais">
        As notificações do sino, como um pedido aprovado ou um convite aceito, ficam guardadas por
        30 dias.
      </p>

      <h2>Para quê</h2>
      <p>
        O e-mail é para você entrar. O nome e o WhatsApp são para organizar os jogos. A data de
        nascimento confirma que você tem 18 anos.
      </p>

      <h2>Quem vê seu WhatsApp</h2>
      <p>Só os organizadores dos jogos em que você está ou pediu para entrar.</p>

      <h2>Onde ficam</h2>
      <p>
        Em servidores nos Estados Unidos. Os e-mails são enviados pelo Brevo. As notificações passam
        criptografadas pelo serviço do seu navegador, como o do Google ou o da Apple.
      </p>

      <h2>Cópias de segurança</h2>
      <p>São criptografadas e apagadas em até 30 dias.</p>

      <h2>Para excluir sua conta</h2>
      <p>Peça pelo e-mail do Voleka.</p>
    </vk-tela>
  `,
  styleUrl: './texto.scss',
})
export class PrivacidadePage {}
