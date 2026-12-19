import type { FilaDeTarefas, TarefaAgendada } from '../../src/aplicacao/portas/fila-de-tarefas.js';

type Situacao = 'pendente' | 'feita' | 'falhou';

export class FilaEmMemoria implements FilaDeTarefas {
  readonly falhas: { id: string; erro: string; proximaTentativaEm: Date | null }[] = [];
  private readonly tarefas: (TarefaAgendada & { situacao: Situacao })[];

  constructor(tarefas: TarefaAgendada[] = []) {
    this.tarefas = tarefas.map((tarefa) => ({ ...tarefa, situacao: 'pendente' }));
  }

  async pegarProximaVencida(agora: Date): Promise<TarefaAgendada | null> {
    const vencidas = this.tarefas
      .filter((tarefa) => tarefa.situacao === 'pendente' && tarefa.venceEm <= agora)
      .sort((a, b) => a.venceEm.getTime() - b.venceEm.getTime());
    return vencidas[0] ?? null;
  }

  async marcarFeita(id: string): Promise<void> {
    this.achar(id).situacao = 'feita';
  }

  async registrarFalha(id: string, erro: string, proximaTentativaEm: Date | null): Promise<void> {
    this.falhas.push({ id, erro, proximaTentativaEm });
    const tarefa = this.achar(id);
    tarefa.tentativas += 1;
    tarefa.situacao = proximaTentativaEm ? 'pendente' : 'falhou';
    tarefa.venceEm = proximaTentativaEm ?? tarefa.venceEm;
  }

  private achar(id: string) {
    const tarefa = this.tarefas.find((candidata) => candidata.id === id);
    if (!tarefa) {
      throw new Error(`Tarefa ${id} não existe`);
    }
    return tarefa;
  }
}
