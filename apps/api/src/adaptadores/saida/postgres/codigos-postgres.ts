import { and, count, desc, eq, gt, sql } from 'drizzle-orm';
import type {
  CodigoDeLogin,
  Codigos,
  FiltroDeCodigos,
  NovoCodigo,
} from '../../../aplicacao/portas/codigos.js';
import type { BancoPostgres } from './banco-postgres.js';
import { codigosDeLogin } from './esquema/codigos-de-login.js';

/** Um número qualquer, que só esta trava usa. */
const TRAVA_DOS_PEDIDOS = 7_301_001;

export class CodigosPostgres implements Codigos {
  constructor(private readonly banco: BancoPostgres) {}

  async travarPedidos(): Promise<void> {
    await this.banco.atual().execute(sql`SELECT pg_advisory_xact_lock(${TRAVA_DOS_PEDIDOS})`);
  }

  async contar({ desde, email, hashDoIp }: FiltroDeCodigos): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(codigosDeLogin)
      .where(
        and(
          gt(codigosDeLogin.criadoEm, desde),
          email === undefined ? undefined : eq(codigosDeLogin.email, email),
          hashDoIp === undefined ? undefined : eq(codigosDeLogin.hashDoIp, hashDoIp),
        ),
      );
    return total;
  }

  async guardar(novo: NovoCodigo): Promise<string> {
    const [{ id }] = await this.banco
      .atual()
      .insert(codigosDeLogin)
      .values(novo)
      .returning({ id: codigosDeLogin.id });
    return id;
  }

  async ultimoDoEmail(email: string): Promise<CodigoDeLogin | null> {
    const [codigo] = await this.banco
      .atual()
      .select()
      .from(codigosDeLogin)
      .where(eq(codigosDeLogin.email, email))
      .orderBy(desc(codigosDeLogin.criadoEm))
      .limit(1)
      .for('update');
    if (!codigo || codigo.hash === null) {
      return null;
    }
    const { id, hash, tentativas, expiraEm, usadoEm } = codigo;
    return { id, email, hash, tentativas, expiraEm, usadoEm };
  }

  async somarTentativa(id: string): Promise<void> {
    await this.banco
      .atual()
      .update(codigosDeLogin)
      .set({ tentativas: sql`${codigosDeLogin.tentativas} + 1` })
      .where(eq(codigosDeLogin.id, id));
  }

  async marcarUsado(id: string, agora: Date): Promise<void> {
    await this.banco
      .atual()
      .update(codigosDeLogin)
      .set({ usadoEm: agora })
      .where(eq(codigosDeLogin.id, id));
  }

  async apagar(id: string): Promise<void> {
    await this.banco.atual().delete(codigosDeLogin).where(eq(codigosDeLogin.id, id));
  }

  async esquecer(id: string): Promise<void> {
    await this.banco
      .atual()
      .update(codigosDeLogin)
      .set({ email: null, hash: null, hashDoIp: null })
      .where(eq(codigosDeLogin.id, id));
  }
}
