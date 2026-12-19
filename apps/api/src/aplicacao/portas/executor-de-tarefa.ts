/**
 * Faz o que uma tarefa agendada pede. Confere o estado atual antes de agir, porque a tarefa
 * pode rodar mais de uma vez (documento 14, seção 5.5).
 */
export interface ExecutorDeTarefa {
  readonly tipo: string;
  executar(dados: Record<string, unknown>, agora: Date): Promise<void>;
}

export const EXECUTORES_DE_TAREFA = Symbol('ExecutoresDeTarefa');
