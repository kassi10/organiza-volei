import { and, eq, lte } from 'drizzle-orm';
import type { NovaSessao, Sessao, Sessoes } from '../../../aplicacao/portas/sessoes.js';
import type { BancoPostgres } from './banco-postgres.js';
import { sessoes } from './esquema/sessoes.js';

export class SessoesPostgres implements Sessoes {
  constructor(private readonly banco: BancoPostgres) {}

  async criar(nova: NovaSessao): Promise<void> {
    await this.banco.atual().insert(sessoes).values(nova);
  }

  async porHash(hash: string): Promise<Sessao | null> {
    const [sessao] = await this.banco
      .atual()
      .select({
        id: sessoes.id,
        pessoaId: sessoes.pessoaId,
        usadaEm: sessoes.usadaEm,
        expiraEm: sessoes.expiraEm,
      })
      .from(sessoes)
      .where(eq(sessoes.hash, hash));
    return sessao ?? null;
  }

  async renovar(id: string, usadaEm: Date, expiraEm: Date): Promise<void> {
    await this.banco.atual().update(sessoes).set({ usadaEm, expiraEm }).where(eq(sessoes.id, id));
  }

  async apagarPorHash(hash: string): Promise<void> {
    await this.banco.atual().delete(sessoes).where(eq(sessoes.hash, hash));
  }

  async apagarVencidas(pessoaId: string, agora: Date): Promise<void> {
    await this.banco
      .atual()
      .delete(sessoes)
      .where(and(eq(sessoes.pessoaId, pessoaId), lte(sessoes.expiraEm, agora)));
  }
}
