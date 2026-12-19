export interface NovaTarefa {
  tipo: string;
  venceEm: Date;
  dados?: Record<string, unknown>;
  /** Com chave, só existe uma tarefa pendente por vez: agendar de novo substitui a anterior. */
  chave?: string;
}

/** Tarefas com hora marcada, executadas pelo relógio (documento 14, seção 5.5). */
export interface Agenda {
  agendar(tarefa: NovaTarefa): Promise<void>;
  cancelar(chave: string): Promise<void>;
}

export const AGENDA = Symbol('Agenda');
