import type { Segredos } from '../portas/segredos.js';
import type { Sessoes } from '../portas/sessoes.js';

interface Dependencias {
  sessoes: Sessoes;
  segredos: Segredos;
}

/** Encerra só a sessão deste aparelho. */
export class Sair {
  constructor(private readonly deps: Dependencias) {}

  async executar(token: string): Promise<void> {
    await this.deps.sessoes.apagarPorHash(this.deps.segredos.hashDoToken(token));
  }
}
