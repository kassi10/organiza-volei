import type { Email, EnvioDeEmail } from '../../src/aplicacao/portas/envio-de-email.js';

export class EmailFalso implements EnvioDeEmail {
  readonly enviados: Email[] = [];
  antesDeEnviar: () => void = () => {};

  async enviar(email: Email): Promise<void> {
    this.antesDeEnviar();
    this.enviados.push(email);
  }

  /** O código que está no assunto do último e-mail. */
  ultimoCodigo(): string {
    return this.enviados.at(-1)!.assunto.slice(0, 6);
  }
}
