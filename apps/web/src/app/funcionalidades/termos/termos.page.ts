import { Component } from '@angular/core';
import { SituacaoComponent } from '../../compartilhado/situacao/situacao.component';
import { TelaComponent } from '../../compartilhado/tela/tela.component';

@Component({
  selector: 'vk-termos',
  imports: [SituacaoComponent, TelaComponent],
  template: `
    <vk-tela fecha semMenu>
      <h1>Termos de uso</h1>
      <vk-situacao tom="atencao">Versão de teste</vk-situacao>

      <h2>Quem pode usar</h2>
      <p>Só maiores de 18 anos, com nome e WhatsApp verdadeiros.</p>

      <h2>O que o Voleka faz</h2>
      <p>
        Ajuda a organizar partidas de vôlei. Quem cria a partida responde por ela: o local, o
        horário, o preço e quem joga.
      </p>

      <h2>Dinheiro</h2>
      <p>O Voleka não cobra nada e não recebe pagamentos. O preço é combinado fora do app.</p>

      <h2>Fase de teste</h2>
      <p>
        O app ainda pode mudar, falhar ou sair do ar. Quando os textos finais saírem, você aceita de
        novo.
      </p>
    </vk-tela>
  `,
  styleUrl: './texto.scss',
})
export class TermosPage {}
