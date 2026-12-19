import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNull,
  lt,
  lte,
  or,
  type SQL,
  sql,
} from 'drizzle-orm';
import type { AvisosFeitos, Partidas } from '../../../aplicacao/portas/partidas.js';
import type { SituacaoDaParticipacao } from '../../../dominio/participacao/participacao.js';
import {
  faixasQueAceitam,
  type FiltroDeJogos,
  HORAS_DO_PERIODO,
} from '../../../dominio/partida/filtro-de-jogos.js';
import type { Confirmado, Partida } from '../../../dominio/partida/partida.js';
import type { BancoPostgres } from './banco-postgres.js';
import { participacoes } from './esquema/participacoes.js';
import { FIM_DA_PARTIDA, partidas } from './esquema/partidas.js';

type Linha = typeof partidas.$inferSelect;

const HORA = sql`extract(hour from ${partidas.inicio} at time zone 'America/Sao_Paulo')`;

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

  async travar(codigo: string): Promise<Partida | null> {
    const doCodigo = eq(partidas.codigo, codigo);
    await this.banco
      .atual()
      .select({ id: partidas.id })
      .from(partidas)
      .where(doCodigo)
      .for('no key update');
    // Só depois da trava: quem a tinha antes pode ter mudado os confirmados.
    return this.achar(doCodigo);
  }

  proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    const espera = and(this.esta(pessoaId, 'pendente', 'espera'), gt(partidas.inicio, agora));
    const condicao = and(or(this.organizaOuJoga(pessoaId), espera), gt(FIM_DA_PARTIDA, agora));
    return this.listar(condicao, limite, asc(partidas.inicio));
  }

  anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    const condicao = and(this.organizaOuJoga(pessoaId), lte(FIM_DA_PARTIDA, agora));
    return this.listar(condicao, limite, desc(partidas.inicio));
  }

  /** A mesma regra de apareceNaLista, em SQL. O teste de integração compara as duas. */
  jogos(filtro: FiltroDeJogos, agora: Date, limite: number): Promise<Partida[]> {
    const { modalidade, categoria, nivel, quando, periodo } = filtro;
    const faixas = nivel && faixasQueAceitam(nivel);
    const horas = periodo && HORAS_DO_PERIODO[periodo];
    const condicao = and(
      eq(partidas.publica, true),
      gt(partidas.inicio, agora),
      modalidade ? eq(partidas.modalidade, modalidade) : undefined,
      categoria ? eq(partidas.categoria, categoria) : undefined,
      faixas
        ? or(
            isNull(partidas.nivelDe),
            and(inArray(partidas.nivelDe, faixas.de), inArray(partidas.nivelAte, faixas.ate)),
          )
        : undefined,
      quando ? and(gte(partidas.inicio, quando.de), lt(partidas.inicio, quando.ate)) : undefined,
      horas ? and(gte(HORA, horas.de), lt(HORA, horas.ate)) : undefined,
    );
    return this.listar(condicao, limite);
  }

  async quantasCriou(organizadorId: string, desde: Date): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(partidas)
      .where(and(eq(partidas.organizadorId, organizadorId), gt(partidas.criadaEm, desde)));
    return total;
  }

  async avisosDosPedidos(partidaId: string): Promise<AvisosFeitos> {
    const [feitos] = await this.banco
      .atual()
      .select({
        avisadosEm: partidas.pedidosAvisadosEm,
        lembradosEm: partidas.pedidosLembradosEm,
      })
      .from(partidas)
      .where(eq(partidas.id, partidaId));
    return feitos ?? { avisadosEm: null, lembradosEm: null };
  }

  async marcarAvisosDosPedidos(
    partidaId: string,
    { avisadosEm, lembradosEm }: Partial<AvisosFeitos>,
  ): Promise<void> {
    await this.banco
      .atual()
      .update(partidas)
      .set({ pedidosAvisadosEm: avisadosEm, pedidosLembradosEm: lembradosEm })
      .where(eq(partidas.id, partidaId));
  }

  private organizaOuJoga(pessoaId: string): SQL | undefined {
    return or(eq(partidas.organizadorId, pessoaId), this.esta(pessoaId, 'confirmado'));
  }

  private esta(pessoaId: string, ...situacoes: SituacaoDaParticipacao[]): SQL {
    const asDaPessoa = this.banco
      .atual()
      .select({ id: participacoes.partidaId })
      .from(participacoes)
      .where(and(eq(participacoes.pessoaId, pessoaId), inArray(participacoes.situacao, situacoes)));
    return inArray(partidas.id, asDaPessoa);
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
      lista.push({ pessoaId, posicoes, desde: desde! }); // O banco exige a data do confirmado.
      porPartida.set(partidaId, lista);
    }
    return porPartida;
  }
}

function paraLinha(partida: Partida, chave: string): typeof partidas.$inferInsert {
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
  const {
    chave: _chave,
    pedidosAvisadosEm: _avisados,
    pedidosLembradosEm: _lembrados,
    nivelDe,
    nivelAte,
    quadra,
    endereco,
    ...resto
  } = linha;
  return {
    ...resto,
    nivel: nivelDe && nivelAte ? { de: nivelDe, ate: nivelAte } : null,
    local: quadra ? { quadra, endereco } : null,
    confirmados,
  };
}
