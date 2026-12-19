import { Component } from '@angular/core';

/** No iPhone, a notificação só chega no app da tela inicial (documento 05, seção 7). */
@Component({
  selector: 'vk-avisos-no-iphone',
  template: `
    <p>No iPhone, as notificações chegam pelo ícone do Voleka na tela inicial:</p>
    <ol>
      <li>No Safari, toque em <strong>Compartilhar</strong>.</li>
      <li>Toque em <strong>Adicionar à Tela de Início</strong>.</li>
      <li>Abra o Voleka pelo ícone, entre na sua conta e ative as notificações no Perfil.</li>
    </ol>
  `,
  styles: `
    p,
    ol {
      margin: 0;
    }

    ol {
      margin-top: 0.5rem;
      padding-left: 1.25rem;
    }

    li + li {
      margin-top: 0.25rem;
    }
  `,
})
export class AvisosNoIphoneComponent {}
