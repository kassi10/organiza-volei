import { signal } from '@angular/core';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** Os dados que uma tela busca na API: carregando, com os dados ou com o motivo da falha. */
export class Carregamento<T> {
  private readonly recebidos = signal<T | null>(null);
  private readonly erro = signal<{ codigo: string | null; mensagem: string } | null>(null);

  readonly dados = this.recebidos.asReadonly();
  readonly falha = this.erro.asReadonly();

  constructor(private readonly buscar: () => Promise<T>) {}

  async carregar(): Promise<void> {
    this.erro.set(null);
    try {
      this.recebidos.set(await this.buscar());
    } catch (erro) {
      this.erro.set({ codigo: codigoDe(erro), mensagem: mensagemDe(erro) });
    }
  }
}
