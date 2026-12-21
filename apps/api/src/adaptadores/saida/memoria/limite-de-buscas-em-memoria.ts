import type { LimiteDeBuscas } from '../../../aplicacao/portas/limite-de-buscas.js';

const LIMITE = 30;
const JANELA_MS = 60 * 60_000;

/**
 * Basta a memória: a API roda num processo só. Se ela reinicia, a conta recomeça, e isso não ajuda
 * quem tenta descobrir telefones, porque são milhões de números.
 */
export class LimiteDeBuscasEmMemoria implements LimiteDeBuscas {
  private readonly feitas = new Map<string, number[]>();

  contar(pessoaId: string, agora: Date): boolean {
    const desde = agora.getTime() - JANELA_MS;
    this.esquecerAntigas(desde);
    const recentes = this.feitas.get(pessoaId) ?? [];
    if (recentes.length >= LIMITE) {
      return false;
    }
    this.feitas.set(pessoaId, [...recentes, agora.getTime()]);
    return true;
  }

  private esquecerAntigas(desde: number): void {
    for (const [pessoaId, horas] of this.feitas) {
      const recentes = horas.filter((hora) => hora > desde);
      if (recentes.length > 0) {
        this.feitas.set(pessoaId, recentes);
      } else {
        this.feitas.delete(pessoaId);
      }
    }
  }
}
