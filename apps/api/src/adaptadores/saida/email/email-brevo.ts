import type { Email, EnvioDeEmail } from '../../../aplicacao/portas/envio-de-email.js';
import { postarJson } from './postar-json.js';

interface Opcoes {
  chave: string;
  remetente: string;
  /** Só os testes trocam. */
  endereco?: string;
}

export class EmailBrevo implements EnvioDeEmail {
  constructor(private readonly opcoes: Opcoes) {}

  async enviar({ para, assunto, texto, html }: Email): Promise<void> {
    const { chave, remetente, endereco = 'https://api.brevo.com' } = this.opcoes;
    const resposta = await postarJson(
      `${endereco}/v3/smtp/email`,
      {
        sender: { name: 'Voleka', email: remetente },
        to: [{ email: para }],
        subject: assunto,
        htmlContent: html,
        textContent: texto,
      },
      { 'api-key': chave },
    );
    if (!resposta.ok) {
      throw new Error(`O Brevo respondeu ${resposta.status} (${await lerCodigo(resposta)})`);
    }
  }
}

/** Só o código do erro: a mensagem do Brevo pode repetir o e-mail da pessoa. */
async function lerCodigo(resposta: Response): Promise<string> {
  const corpo = (await resposta.json().catch(() => null)) as { code?: unknown } | null;
  return typeof corpo?.code === 'string' ? corpo.code : 'sem código';
}
