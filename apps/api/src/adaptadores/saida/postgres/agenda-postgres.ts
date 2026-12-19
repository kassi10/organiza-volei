import { and, eq, sql } from 'drizzle-orm';
import type { Agenda, NovaTarefa } from '../../../aplicacao/portas/agenda.js';
import type { BancoPostgres } from './banco-postgres.js';
import { tarefasAgendadas } from './esquema/tarefas-agendadas.js';

export class AgendaPostgres implements Agenda {
  constructor(private readonly banco: BancoPostgres) {}

  async agendar({ tipo, venceEm, dados = {}, chave }: NovaTarefa): Promise<void> {
    await this.banco
      .atual()
      .insert(tarefasAgendadas)
      .values({ tipo, venceEm, dados, chave })
      .onConflictDoUpdate({
        target: tarefasAgendadas.chave,
        targetWhere: sql`situacao = 'pendente'`,
        set: { tipo, venceEm, dados, tentativas: 0, ultimoErro: null },
      });
  }

  async cancelar(chave: string): Promise<void> {
    await this.banco
      .atual()
      .update(tarefasAgendadas)
      .set({ situacao: 'cancelada' })
      .where(and(eq(tarefasAgendadas.chave, chave), eq(tarefasAgendadas.situacao, 'pendente')));
  }
}
