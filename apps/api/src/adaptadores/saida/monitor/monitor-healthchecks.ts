import type { MonitorDoRelogio } from '../../../aplicacao/portas/monitor-do-relogio.js';

const TEMPO_LIMITE_MS = 5_000;

/** Avisa o healthchecks.io. Se os avisos pararem, ele manda um e-mail ao criador. */
export class MonitorHealthchecks implements MonitorDoRelogio {
  constructor(private readonly url: string | null) {}

  async avisarExecucao(): Promise<void> {
    if (!this.url) {
      return;
    }
    const resposta = await fetch(this.url, { signal: AbortSignal.timeout(TEMPO_LIMITE_MS) });
    if (!resposta.ok) {
      // Sem a url: quem a conhece pode mandar avisos falsos.
      throw new Error(`healthchecks.io respondeu ${resposta.status}`);
    }
  }
}
