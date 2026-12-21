import { signal, type Signal, type WritableSignal } from '@angular/core';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** Os dados que uma tela busca na API: carregando, com os dados ou com o motivo da falha. */
export class Carregamento<T> {
  private readonly recebidos: WritableSignal<T | null>;
  private readonly erro = signal<{ codigo: string | null; mensagem: string } | null>(null);
  private readonly emAndamento = signal(false);
  private ultimoPedido = 0;

  /** Enquanto busca de novo, continuam os de antes. */
  readonly dados: Signal<T | null>;
  readonly falha = this.erro.asReadonly();
  readonly carregando = this.emAndamento.asReadonly();

  constructor(
    private readonly buscar: () => Promise<T>,
    inicial: T | null = null,
  ) {
    this.recebidos = signal(inicial);
    this.dados = this.recebidos.asReadonly();
  }

  /** Os dados chegaram por outro caminho, como a resposta de uma ação. Valem mais que uma busca em andamento. */
  receber(dados: T): void {
    this.ultimoPedido++;
    this.recebidos.set(dados);
    this.erro.set(null);
    this.emAndamento.set(false);
  }

  /** Só vale a resposta do último pedido: a de um pedido anterior pode chegar depois. */
  async carregar(): Promise<void> {
    const pedido = ++this.ultimoPedido;
    this.erro.set(null);
    this.emAndamento.set(true);
    try {
      const dados = await this.buscar();
      if (pedido === this.ultimoPedido) {
        this.recebidos.set(dados);
      }
    } catch (erro) {
      if (pedido === this.ultimoPedido) {
        this.recebidos.set(null);
        this.erro.set({ codigo: codigoDe(erro), mensagem: mensagemDe(erro) });
      }
    } finally {
      if (pedido === this.ultimoPedido) {
        this.emAndamento.set(false);
      }
    }
  }
}
