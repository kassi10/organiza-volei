import { and, asc, count, desc, eq, gt, inArray, lte, or, type SQL, sql } from 'drizzle-orm';
import type { Partidas } from '../../../aplicacao/portas/partidas.js';
import type { Confirmado, Partida } from '../../../dominio/partida/partida.js';
import type { BancoPostgres } from './banco-postgres.js';
import { participacoes } from './esquema/participacoes.js';
import { partidas } from './esquema/partidas.js';

type Linha = typeof partidas.$inferSelect;

const FIM = sql`${partidas.inicio} + make_interval(mins => ${partidas.duracaoMin})`;

export class PartidasPostgres implements Partidas {
  constructor(private readonly banco: BancoPostgres) {}

  criar(partida: Partida, chave: string): Promise<void> {
    return this.banco.emTransacao(async () => {
      await this.banco.atual().insert(partidas).values(paraLinha(partida, chave));
      if (partida.confirmados.length > 0) {
        await this.banco
          .atual()
          .insert(participacoes)
          .values(
            partida.confirmados.map((confirmado) => ({
              ...confirmado,
              partidaId: partida.id,
              situacao: 'confirmado' as const,
            })),
          );
      }
    });
  }

  porChave(organizadorId: string, chave: string): Promise<Partida | null> {
    return this.achar(and(eq(partidas.organizadorId, organizadorId), eq(partidas.chave, chave)));
  }

  porCodigo(codigo: string): Promise<Partida | null> {
    return this.achar(eq(partidas.codigo, codigo));
  }

  proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    const condicao = and(this.organizaOuJoga(pessoaId), gt(FIM, agora));
    return this.listar(condicao, limite, asc(partidas.inicio));
  }

  anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    const condicao = and(this.organizaOuJoga(pessoaId), lte(FIM, agora));
    return this.listar(condicao, limite, desc(partidas.inicio));
  }

  async quantasCriou(organizadorId: string, desde: Date): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(partidas)
      .where(and(eq(partidas.organizadorId, organizadorId), gt(partidas.criadaEm, desde)));
    return total;
  }

  private organizaOuJoga(pessoaId: string): SQL | undefined {
    const emQueJoga = this.banco
      .atual()
      .select({ id: participacoes.partidaId })
      .from(participacoes)
      .where(eq(participacoes.pessoaId, pessoaId));
    return or(eq(partidas.organizadorId, pessoaId), inArray(partidas.id, emQueJoga));
  }

  private async achar(condicao: SQL | undefined): Promise<Partida | null> {
    const [partida] = await this.listar(condicao, 1);
    return partida ?? null;
  }

  private async listar(
    condicao: SQL | undefined,
    limite: number,
    ordem: SQL = asc(partidas.inicio),
  ): Promise<Partida[]> {
    const linhas = await this.banco
      .atual()
      .select()
      .from(partidas)
      .where(condicao)
      .orderBy(ordem, asc(partidas.id))
      .limit(limite);
    const confirmados = await this.confirmadosDe(linhas.map(({ id }) => id));
    return linhas.map((linha) => paraPartida(linha, confirmados.get(linha.id) ?? []));
  }

  private async confirmadosDe(ids: string[]): Promise<Map<string, Confirmado[]>> {
    const porPartida = new Map<string, Confirmado[]>();
    if (ids.length === 0) {
      return porPartida;
    }
    const linhas = await this.banco
      .atual()
      .select()
      .from(participacoes)
      .where(and(inArray(participacoes.partidaId, ids), eq(participacoes.situacao, 'confirmado')))
      .orderBy(asc(participacoes.desde), asc(participacoes.pessoaId));
    for (const { partidaId, pessoaId, posicoes, desde } of linhas) {
      const lista = porPartida.get(partidaId) ?? [];
      lista.push({ pessoaId, posicoes, desde });
      porPartida.set(partidaId, lista);
    }
    return porPartida;
  }
}

function paraLinha(partida: Partida, chave: string): Linha {
  const { confirmados: _, nivel, local, ...resto } = partida;
  return {
    ...resto,
    chave,
    nivelDe: nivel?.de ?? null,
    nivelAte: nivel?.ate ?? null,
    quadra: local?.quadra ?? null,
    endereco: local?.endereco ?? null,
  };
}

function paraPartida(linha: Linha, confirmados: Confirmado[]): Partida {
  const { chave: _, nivelDe, nivelAte, quadra, endereco, ...resto } = linha;
  return {
    ...resto,
    nivel: nivelDe && nivelAte ? { de: nivelDe, ate: nivelAte } : null,
    local: quadra ? { quadra, endereco } : null,
    confirmados,
  };
}
