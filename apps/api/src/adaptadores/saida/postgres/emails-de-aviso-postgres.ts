import { count, gt, lt } from 'drizzle-orm';
import type { EmailsDeAviso } from '../../../aplicacao/portas/emails-de-aviso.js';
import type { BancoPostgres } from './banco-postgres.js';
import { emailsDeAviso } from './esquema/emails-de-aviso.js';

const GUARDADOS_POR_MS = 2 * 24 * 60 * 60_000;

export class EmailsDeAvisoPostgres implements EmailsDeAviso {
  constructor(private readonly banco: BancoPostgres) {}

  async quantosDesde(desde: Date): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(emailsDeAviso)
      .where(gt(emailsDeAviso.enviadoEm, desde));
    return total;
  }

  /** Aproveita para apagar os que já não entram em nenhuma conta. */
  async registrar(agora: Date): Promise<void> {
    const antigos = new Date(agora.getTime() - GUARDADOS_POR_MS);
    await this.banco.atual().delete(emailsDeAviso).where(lt(emailsDeAviso.enviadoEm, antigos));
    await this.banco.atual().insert(emailsDeAviso).values({ enviadoEm: agora });
  }
}
