import type { Email, EnvioDeEmail } from '../../../aplicacao/portas/envio-de-email.js';
import { postarJson } from './postar-json.js';

/** No computador de quem desenvolve, o e-mail não sai: fica no Mailpit, para ler no navegador. */
export class EmailMailpit implements EnvioDeEmail {
  constructor(private readonly endereco: string) {}

  async enviar({ para, assunto, texto, html }: Email): Promise<void> {
    const resposta = await postarJson(`${this.endereco}/api/v1/send`, {
      From: { Name: 'Voleka', Email: 'voleka@localhost' },
      To: [{ Email: para }],
      Subject: assunto,
      HTML: html,
      Text: texto,
    });
    if (!resposta.ok) {
      throw new Error(`O Mailpit respondeu ${resposta.status}`);
    }
  }
}
