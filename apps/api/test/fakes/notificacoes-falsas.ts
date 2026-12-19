import type {
  EnvioDeNotificacao,
  Notificacao,
} from '../../src/aplicacao/portas/envio-de-notificacao.js';
import type { Inscricao } from '../../src/aplicacao/portas/inscricoes.js';

export class NotificacoesFalsas implements EnvioDeNotificacao {
  enviadas: { endereco: string; notificacao: Notificacao }[] = [];
  /** O que o serviço do navegador responde para cada aparelho. */
  responder: (endereco: string) => 'entregue' | 'sumiu' = () => 'entregue';

  async enviar({ endereco }: Inscricao, notificacao: Notificacao): Promise<'entregue' | 'sumiu'> {
    const resposta = this.responder(endereco);
    if (resposta === 'entregue') {
      this.enviadas.push({ endereco, notificacao });
    }
    return resposta;
  }
}
