import type { Agenda, NovaTarefa } from '../../src/aplicacao/portas/agenda.js';

export class AgendaFalsa implements Agenda {
  tarefas: NovaTarefa[] = [];

  async agendar(tarefa: NovaTarefa): Promise<void> {
    this.tarefas = this.tarefas.filter(({ chave }) => !chave || chave !== tarefa.chave);
    this.tarefas.push(tarefa);
  }

  async cancelar(chave: string): Promise<void> {
    this.tarefas = this.tarefas.filter((tarefa) => tarefa.chave !== chave);
  }
}
