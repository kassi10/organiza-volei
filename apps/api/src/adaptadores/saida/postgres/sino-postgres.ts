import { and, count, desc, eq, isNull, lt, lte } from 'drizzle-orm';
import type { NotificacaoGuardada, NovaNotificacao, Sino } from '../../../aplicacao/portas/sino.js';
import type { BancoPostgres } from './banco-postgres.js';
import { notificacoes } from './esquema/notificacoes.js';
import { partidas } from './esquema/partidas.js';
import { pessoas } from './esquema/pessoas.js';

export class SinoPostgres implements Sino {
  constructor(private readonly banco: BancoPostgres) {}

  async guardar(novas: readonly NovaNotificacao[], agora: Date): Promise<void> {
    if (novas.length > 0) {
      await this.banco
        .atual()
        .insert(notificacoes)
        .values(novas.map((nova) => ({ ...nova, criadaEm: agora })));
    }
  }

  async ultimasDe(pessoaId: string, quantas: number): Promise<NotificacaoGuardada[]> {
    const linhas = await this.banco
      .atual()
      .select({
        id: notificacoes.id,
        tipo: notificacoes.tipo,
        codigo: notificacoes.codigo,
        dados: notificacoes.dados,
        partida: { modalidade: partidas.modalidade, inicio: partidas.inicio },
        nome: pessoas.nome,
        criadaEm: notificacoes.criadaEm,
        lidaEm: notificacoes.lidaEm,
      })
      .from(notificacoes)
      .innerJoin(partidas, eq(partidas.codigo, notificacoes.codigo))
      .leftJoin(pessoas, eq(pessoas.id, notificacoes.quem))
      .where(eq(notificacoes.pessoaId, pessoaId))
      .orderBy(desc(notificacoes.criadaEm), desc(notificacoes.id))
      .limit(quantas);
    return linhas.map(({ lidaEm, ...linha }) => ({ ...linha, lida: lidaEm !== null }));
  }

  async quantasNovas(pessoaId: string): Promise<number> {
    const [{ quantas }] = await this.banco
      .atual()
      .select({ quantas: count() })
      .from(notificacoes)
      .where(and(eq(notificacoes.pessoaId, pessoaId), isNull(notificacoes.lidaEm)));
    return quantas;
  }

  async marcarLidas(pessoaId: string, ate: Date, agora: Date): Promise<void> {
    await this.banco
      .atual()
      .update(notificacoes)
      .set({ lidaEm: agora })
      .where(
        and(
          eq(notificacoes.pessoaId, pessoaId),
          isNull(notificacoes.lidaEm),
          lte(notificacoes.criadaEm, ate),
        ),
      );
  }

  async apagarConvite(pessoaId: string, codigo: string): Promise<void> {
    await this.banco
      .atual()
      .delete(notificacoes)
      .where(
        and(
          eq(notificacoes.pessoaId, pessoaId),
          eq(notificacoes.codigo, codigo),
          eq(notificacoes.tipo, 'convidado'),
        ),
      );
  }

  async apagarAntesDe(instante: Date): Promise<void> {
    await this.banco.atual().delete(notificacoes).where(lt(notificacoes.criadaEm, instante));
  }
}
