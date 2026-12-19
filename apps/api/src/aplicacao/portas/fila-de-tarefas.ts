export interface TarefaAgendada {
  id: string;
  tipo: string;
  venceEm: Date;
  dados: Record<string, unknown>;
  tentativas: number;
}

/** O lado do relógio na agenda: pega o que venceu e registra o resultado. */
export interface FilaDeTarefas {
  /** A pendente que venceu há mais tempo, ou null. Só funciona dentro de uma transação. */
  pegarProximaVencida(agora: Date): Promise<TarefaAgendada | null>;
  marcarFeita(id: string, agora: Date): Promise<void>;
  /** Soma uma tentativa. Com uma data, tenta de novo nela; com null, desiste da tarefa. */
  registrarFalha(id: string, erro: string, proximaTentativaEm: Date | null): Promise<void>;
}

export const FILA_DE_TAREFAS = Symbol('FilaDeTarefas');
