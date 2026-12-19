import { and, asc, eq, lte, sql } from 'drizzle-orm';
import type { FilaDeTarefas, TarefaAgendada } from '../../../aplicacao/portas/fila-de-tarefas.js';
import type { BancoPostgres } from './banco-postgres.js';
import { tarefasAgendadas } from './esquema/tarefas-agendadas.js';

export class FilaPostgres implements FilaDeTarefas {
  constructor(private readonly banco: BancoPostgres) {}

  /**
   * Trava a tarefa até o fim da transação e pula as que outra execução já travou. Fora de uma
   * transação a trava se solta na hora, e duas execuções poderiam pegar a mesma tarefa.
   */
  async pegarProximaVencida(agora: Date): Promise<TarefaAgendada | null> {
    const [tarefa] = await this.banco
      .atual()
      .select({
        id: tarefasAgendadas.id,
        tipo: tarefasAgendadas.tipo,
        venceEm: tarefasAgendadas.venceEm,
        dados: tarefasAgendadas.dados,
        tentativas: tarefasAgendadas.tentativas,
      })
      .from(tarefasAgendadas)
      .where(and(eq(tarefasAgendadas.situacao, 'pendente'), lte(tarefasAgendadas.venceEm, agora)))
      .orderBy(asc(tarefasAgendadas.venceEm))
      .limit(1)
      .for('update', { skipLocked: true });

    return tarefa ?? null;
  }

  async marcarFeita(id: string, agora: Date): Promise<void> {
    await this.banco
      .atual()
      .update(tarefasAgendadas)
      .set({ situacao: 'feita', executadaEm: agora })
      .where(eq(tarefasAgendadas.id, id));
  }

  /** Só mexe numa tarefa ainda pendente: outra execução pode tê-la concluído depois da falha. */
  async registrarFalha(id: string, erro: string, proximaTentativaEm: Date | null): Promise<void> {
    await this.banco
      .atual()
      .update(tarefasAgendadas)
      .set({
        tentativas: sql`${tarefasAgendadas.tentativas} + 1`,
        ultimoErro: erro,
        ...(proximaTentativaEm ? { venceEm: proximaTentativaEm } : { situacao: 'falhou' }),
      })
      .where(and(eq(tarefasAgendadas.id, id), eq(tarefasAgendadas.situacao, 'pendente')));
  }
}
