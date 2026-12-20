import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import {
  exigirQueNaoComecou,
  SITUACOES_DA_PARTICIPACAO,
  type SituacaoDaParticipacao,
} from '../../dominio/participacao/participacao.js';
import { exigirAdmin } from '../../dominio/participacao/responder.js';
import { ehAdmin } from '../../dominio/partida/partida.js';
import { lerTelefone } from '../../dominio/pessoa/telefone.js';
import { acharPartida } from '../partida/achar-partida.js';
import type { LimiteDeBuscas } from '../portas/limite-de-buscas.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';

const MAXIMO = 20;
const NA_PARTIDA = ['confirmado', 'convidado', 'pendente', 'espera'] as const;
type Lugar = (typeof NA_PARTIDA)[number];

/** Quem pode virar fixo ou co-organizador. Nunca leva telefone nem e-mail (D-106). */
export interface PessoaAchada {
  pessoaId: string;
  nome: string;
  /** Quando jogou com quem busca pela última vez. Separa duas pessoas com o mesmo nome. */
  ultimoJogo: Date | null;
  /** O lugar dela nesta partida. */
  lugar: Lugar | null;
  admin: boolean;
  /** É quem está buscando. */
  eu: boolean;
}

interface Dependencias {
  relogio: Relogio;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  limite: LimiteDeBuscas;
}

/**
 * Pelo nome, acha quem já esteve numa partida com o admin, e quem pediu ou foi chamado nesta, até
 * quem foi recusado por engano. Pelo telefone completo, qualquer pessoa cadastrada (D-105).
 */
export class BuscarPessoas {
  constructor(private readonly deps: Dependencias) {}

  async executar(admin: string, codigo: string, busca: string): Promise<PessoaAchada[]> {
    const { relogio, partidas, participacoes, pessoas } = this.deps;
    const agora = relogio.agora();
    const partida = await acharPartida(codigo, (valido) => partidas.porCodigo(valido));
    exigirAdmin(partida, admin);
    exigirQueNaoComecou(partida, agora);

    const companheiros = await participacoes.companheirosDe(admin, agora);
    const telefone = telefoneEm(busca);
    if (telefone && !this.deps.limite.contar(admin, agora)) {
      throw new ErroDeRegra('MUITAS_BUSCAS');
    }
    const daqui = await participacoes.nasPartidas([partida.id], SITUACOES_DA_PARTICIPACAO);
    const situacoes = new Map(daqui.map(({ pessoaId, situacao }) => [pessoaId, situacao]));
    const nomes = telefone
      ? await pessoas.porTelefone(telefone)
      : await pessoas.nomesDe([...new Set([admin, ...companheiros.keys(), ...situacoes.keys()])]);

    const achadas = [...nomes]
      .filter(([, nome]) => telefone || combina(nome, busca))
      .map(([pessoaId, nome]) => ({
        pessoaId,
        nome,
        ultimoJogo: companheiros.get(pessoaId) ?? null,
        lugar: lugarDe(situacoes.get(pessoaId)),
        admin: ehAdmin(partida, pessoaId),
        eu: pessoaId === admin,
      }));
    const quemBusca = achadas.filter(({ eu }) => eu);
    const outras = achadas.filter(({ eu }) => !eu).toSorted(porUltimoJogo);
    // Quem busca só aparece se ainda puder se adicionar (D-110).
    return [...quemBusca.filter(({ lugar }) => lugar === null), ...outras].slice(0, MAXIMO);
  }
}

function lugarDe(situacao?: SituacaoDaParticipacao): Lugar | null {
  return NA_PARTIDA.find((lugar) => lugar === situacao) ?? null;
}

function telefoneEm(busca: string): string | null {
  try {
    return lerTelefone(busca);
  } catch {
    return null;
  }
}

/** Compara do começo de uma palavra, sem acento e sem diferença de maiúscula. */
function combina(nome: string, busca: string): boolean {
  return ` ${simples(nome)}`.includes(` ${simples(busca)}`);
}

function simples(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

function porUltimoJogo(a: PessoaAchada, b: PessoaAchada): number {
  const diferenca = (b.ultimoJogo?.getTime() ?? 0) - (a.ultimoJogo?.getTime() ?? 0);
  return diferenca || a.nome.localeCompare(b.nome, 'pt-BR');
}
