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
  notInArray,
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
import type { CoOrganizador, Partida } from '../../../dominio/partida/partida.js';
import type { BancoPostgres } from './banco-postgres.js';
import { coOrganizadores } from './esquema/co-organizadores.js';
import { participacoes } from './esquema/participacoes.js';
import { FIM_DA_PARTIDA, partidas } from './esquema/partidas.js';

type Linha = typeof partidas.$inferSelect;
type Gente = Pick<Partida, 'confirmados' | 'convidados' | 'coOrganizadores'>;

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
    const espera = and(
      this.esta(pessoaId, 'pendente', 'espera', 'convidado'),
      gt(partidas.inicio, agora),
    );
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

  naoComecaram(agora: Date): Promise<Partida[]> {
    return this.listar(gt(partidas.inicio, agora));
  }

  async salvarCoOrganizadores(partidaId: string, lista: readonly CoOrganizador[]): Promise<void> {
    const banco = this.banco.atual();
    const ids = lista.map(({ pessoaId }) => pessoaId);
    await banco
      .delete(coOrganizadores)
      .where(
        and(eq(coOrganizadores.partidaId, partidaId), notInArray(coOrganizadores.pessoaId, ids)),
      );
    if (lista.length > 0) {
      await banco
        .insert(coOrganizadores)
        .values(lista.map((uma) => ({ ...uma, partidaId })))
        .onConflictDoNothing();
    }
  }

  async passarOrganizacao(partidaId: string, pessoaId: string): Promise<void> {
    const banco = this.banco.atual();
    await banco.update(partidas).set({ organizadorId: pessoaId }).where(eq(partidas.id, partidaId));
    await banco
      .delete(coOrganizadores)
      .where(and(eq(coOrganizadores.partidaId, partidaId), eq(coOrganizadores.pessoaId, pessoaId)));
  }

  private organizaOuJoga(pessoaId: string): SQL | undefined {
    const queAjuda = this.banco
      .atual()
      .select({ id: coOrganizadores.partidaId })
      .from(coOrganizadores)
      .where(eq(coOrganizadores.pessoaId, pessoaId));
    return or(
      eq(partidas.organizadorId, pessoaId),
      inArray(partidas.id, queAjuda),
      this.esta(pessoaId, 'confirmado'),
    );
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

  /** Sem limite, traz todas. */
  private async listar(
    condicao: SQL | undefined,
    limite?: number,
    ordem: SQL = asc(partidas.inicio),
  ): Promise<Partida[]> {
    const consulta = this.banco
      .atual()
      .select()
      .from(partidas)
      .where(condicao)
      .orderBy(ordem, asc(partidas.id))
      .$dynamic();
    const linhas = await (limite === undefined ? consulta : consulta.limit(limite));
    const ids = linhas.map(({ id }) => id);
    const gente = await this.genteDe(ids);
    return linhas.map((linha) => paraPartida(linha, gente.get(linha.id)!));
  }

  /** Quem ocupa vaga e quem ajuda a organizar, de todas as partidas de uma vez. */
  private async genteDe(ids: string[]): Promise<Map<string, Gente>> {
    const porPartida = new Map<string, Gente>(
      ids.map((id) => [id, { confirmados: [], convidados: [], coOrganizadores: [] }]),
    );
    if (ids.length === 0) {
      return porPartida;
    }
    const banco = this.banco.atual();
    const comVaga = await banco
      .select()
      .from(participacoes)
      .where(
        and(
          inArray(participacoes.partidaId, ids),
          inArray(participacoes.situacao, ['confirmado', 'convidado']),
        ),
      )
      .orderBy(
        asc(participacoes.desde),
        asc(participacoes.convidadoEm),
        asc(participacoes.pessoaId),
      );
    const queAjudam = await banco
      .select()
      .from(coOrganizadores)
      .where(inArray(coOrganizadores.partidaId, ids))
      .orderBy(asc(coOrganizadores.desde), asc(coOrganizadores.pessoaId));

    // O banco exige a data do confirmado e a do convidado.
    for (const { partidaId, pessoaId, situacao, posicoes, desde, convidadoEm } of comVaga) {
      const gente = porPartida.get(partidaId)!;
      if (situacao === 'confirmado') {
        gente.confirmados.push({ pessoaId, posicoes, desde: desde! });
      } else {
        gente.convidados.push({ pessoaId, convidadoEm: convidadoEm! });
      }
    }
    for (const { partidaId, ...ajuda } of queAjudam) {
      porPartida.get(partidaId)!.coOrganizadores.push(ajuda);
    }
    return porPartida;
  }
}

function paraLinha(partida: Partida, chave: string): typeof partidas.$inferInsert {
  const { confirmados: _c, convidados: _v, coOrganizadores: _o, nivel, local, ...resto } = partida;
  return {
    ...resto,
    chave,
    nivelDe: nivel?.de ?? null,
    nivelAte: nivel?.ate ?? null,
    quadra: local?.quadra ?? null,
    endereco: local?.endereco ?? null,
  };
}

function paraPartida(linha: Linha, gente: Gente): Partida {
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
    ...gente,
  };
}
