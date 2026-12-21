import type { Codigos } from '../portas/codigos.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';

export const ESQUECER_CODIGO = 'esquecer-codigo';

/** Um dia depois, o e-mail de quem pediu o código não serve para mais nada. */
export class EsquecerCodigo implements ExecutorDeTarefa {
  readonly tipo = ESQUECER_CODIGO;

  constructor(private readonly codigos: Codigos) {}

  async executar(dados: Record<string, unknown>): Promise<void> {
    await this.codigos.esquecer(String(dados.codigoId));
  }
}
