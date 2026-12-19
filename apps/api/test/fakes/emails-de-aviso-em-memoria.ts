import type { EmailsDeAviso } from '../../src/aplicacao/portas/emails-de-aviso.js';

export class EmailsDeAvisoEmMemoria implements EmailsDeAviso {
  enviadosEm: Date[] = [];

  async quantosDesde(desde: Date): Promise<number> {
    return this.enviadosEm.filter((em) => em > desde).length;
  }

  async registrar(agora: Date): Promise<void> {
    this.enviadosEm.push(agora);
  }
}
