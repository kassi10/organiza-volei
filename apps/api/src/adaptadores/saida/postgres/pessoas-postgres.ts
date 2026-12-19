import { eq, getTableColumns, inArray, type SQL } from 'drizzle-orm';
import type { EdicaoDePessoa, Pessoas } from '../../../aplicacao/portas/pessoas.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import type { BancoPostgres } from './banco-postgres.js';
import { pessoas } from './esquema/pessoas.js';

const { criadaEm: _, ...COLUNAS } = getTableColumns(pessoas);

export class PessoasPostgres implements Pessoas {
  constructor(private readonly banco: BancoPostgres) {}

  porId(id: string): Promise<Pessoa | null> {
    return this.achar(eq(pessoas.id, id));
  }

  porEmail(email: string): Promise<Pessoa | null> {
    return this.achar(eq(pessoas.email, email));
  }

  porGoogleSub(sub: string): Promise<Pessoa | null> {
    return this.achar(eq(pessoas.googleSub, sub));
  }

  async nomesDe(ids: readonly string[]): Promise<Map<string, string>> {
    if (ids.length === 0) {
      return new Map();
    }
    const linhas = await this.banco
      .atual()
      .select({ id: pessoas.id, nome: pessoas.nome })
      .from(pessoas)
      .where(inArray(pessoas.id, [...ids]));
    return new Map(linhas.map(({ id, nome }) => [id, nome]));
  }

  async travar(id: string): Promise<void> {
    await this.banco
      .atual()
      .select({ id: pessoas.id })
      .from(pessoas)
      .where(eq(pessoas.id, id))
      .for('update');
  }

  async criar(nova: Omit<Pessoa, 'id'>): Promise<Pessoa | null> {
    const [criada] = await this.banco
      .atual()
      .insert(pessoas)
      .values(nova)
      .onConflictDoNothing()
      .returning(COLUNAS);
    return criada ?? null;
  }

  async ligarGoogle(id: string, sub: string): Promise<void> {
    await this.banco.atual().update(pessoas).set({ googleSub: sub }).where(eq(pessoas.id, id));
  }

  async editar(id: string, { nome, telefone, alturaCm }: EdicaoDePessoa): Promise<Pessoa> {
    const [editada] = await this.banco
      .atual()
      .update(pessoas)
      .set({ nome, telefone, alturaCm })
      .where(eq(pessoas.id, id))
      .returning(COLUNAS);
    if (!editada) {
      throw new Error('A pessoa a editar não existe mais');
    }
    return editada;
  }

  private async achar(condicao: SQL): Promise<Pessoa | null> {
    const [pessoa] = await this.banco.atual().select(COLUNAS).from(pessoas).where(condicao);
    return pessoa ?? null;
  }
}
