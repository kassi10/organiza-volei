import type { Janela, Medicoes } from '../../src/aplicacao/portas/medicoes.js';

const DIA_MS = 24 * 60 * 60 * 1000;

/**
 * Cada medição devolve um número diferente, e a semana anterior soma 100. Os ativos devolvem
 * quantos dias há entre o instante pedido e `agora`. Assim o teste vê se cada número foi para o
 * lugar certo. Guarda as janelas e os instantes que recebeu.
 */
export class MedicoesFalsas implements Medicoes {
  readonly janelas: Janela[] = [];
  readonly instantes: Date[] = [];

  constructor(private readonly agora: Date) {}

  async cadastros(): Promise<number> {
    return 1;
  }

  async cadastrosNa(janela: Janela): Promise<number> {
    return this.na(janela, 2);
  }

  async ativosDesde(depoisDe: Date): Promise<number> {
    this.instantes.push(depoisDe);
    return Math.round((this.agora.getTime() - depoisDe.getTime()) / DIA_MS);
  }

  async partidasCriadasNa(janela: Janela): Promise<number> {
    return this.na(janela, 4);
  }

  async organizadores(): Promise<{ total: number; recorrentes: number }> {
    return { total: 5, recorrentes: 6 };
  }

  async pedidosFeitosNa(janela: Janela): Promise<number> {
    return this.na(janela, 8);
  }

  async pedidosAprovadosNa(janela: Janela): Promise<number> {
    return this.na(janela, 9);
  }

  private na(janela: Janela, numero: number): number {
    this.janelas.push(janela);
    return janela.ate === null ? numero : numero + 100;
  }
}
