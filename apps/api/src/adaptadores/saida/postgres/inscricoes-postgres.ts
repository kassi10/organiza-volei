import { and, desc, eq, notInArray } from 'drizzle-orm';
import type {
  Inscricao,
  InscricaoGuardada,
  Inscricoes,
} from '../../../aplicacao/portas/inscricoes.js';
import type { BancoPostgres } from './banco-postgres.js';
import { inscricoesDeAviso } from './esquema/inscricoes-de-aviso.js';

export class InscricoesPostgres implements Inscricoes {
  constructor(private readonly banco: BancoPostgres) {}

  async guardar(
    pessoaId: string,
    { endereco, p256dh, auth }: Inscricao,
    agora: Date,
  ): Promise<void> {
    const dados = { pessoaId, p256dh, auth, inscritaEm: agora };
    await this.banco
      .atual()
      .insert(inscricoesDeAviso)
      .values({ endereco, ...dados })
      .onConflictDoUpdate({ target: inscricoesDeAviso.endereco, set: dados });
  }

  async manterAsMaisNovas(pessoaId: string, quantas: number): Promise<void> {
    const banco = this.banco.atual();
    const maisNovas = banco
      .select({ id: inscricoesDeAviso.id })
      .from(inscricoesDeAviso)
      .where(eq(inscricoesDeAviso.pessoaId, pessoaId))
      .orderBy(desc(inscricoesDeAviso.inscritaEm))
      .limit(quantas);
    await banco
      .delete(inscricoesDeAviso)
      .where(
        and(eq(inscricoesDeAviso.pessoaId, pessoaId), notInArray(inscricoesDeAviso.id, maisNovas)),
      );
  }

  async porId(id: string): Promise<InscricaoGuardada | null> {
    const [achada] = await this.banco
      .atual()
      .select({
        id: inscricoesDeAviso.id,
        pessoaId: inscricoesDeAviso.pessoaId,
        endereco: inscricoesDeAviso.endereco,
        p256dh: inscricoesDeAviso.p256dh,
        auth: inscricoesDeAviso.auth,
      })
      .from(inscricoesDeAviso)
      .where(eq(inscricoesDeAviso.id, id));
    return achada ?? null;
  }

  async idsDaPessoa(pessoaId: string): Promise<string[]> {
    const linhas = await this.banco
      .atual()
      .select({ id: inscricoesDeAviso.id })
      .from(inscricoesDeAviso)
      .where(eq(inscricoesDeAviso.pessoaId, pessoaId));
    return linhas.map(({ id }) => id);
  }

  async apagar(id: string): Promise<void> {
    await this.banco.atual().delete(inscricoesDeAviso).where(eq(inscricoesDeAviso.id, id));
  }

  async apagarDaPessoa(pessoaId: string, endereco: string): Promise<void> {
    await this.banco
      .atual()
      .delete(inscricoesDeAviso)
      .where(
        and(eq(inscricoesDeAviso.pessoaId, pessoaId), eq(inscricoesDeAviso.endereco, endereco)),
      );
  }
}
