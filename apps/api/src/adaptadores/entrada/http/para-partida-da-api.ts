import type {
  MeuHorario,
  OutroJogo,
  JogadorNaPartida,
  PartidaDaApi,
  PessoaNaPartida,
  ResumoDaPartida,
} from '@voleka/contratos';
import type {
  Jogador,
  PartidaVista,
  PessoaNaPartida as PessoaNaPartidaVista,
} from '../../../aplicacao/partida/partida-vista.js';
import type { LugarEmPartida, NoHorario } from '../../../dominio/participacao/outras.js';

/** Campo por campo, para um dado novo da partida nunca sair sem alguém decidir. */
export function paraResumoDaApi({ partida, ...vista }: PartidaVista): ResumoDaPartida {
  return {
    codigo: partida.codigo,
    modalidade: partida.modalidade,
    categoria: partida.categoria,
    nivel: partida.nivel,
    formato: partida.formato,
    jeitoDeJogar: partida.jeitoDeJogar,
    bloqueioContaToque: partida.bloqueioContaToque,
    usaLibero: partida.usaLibero,
    outrasRegras: partida.outrasRegras,
    inicio: partida.inicio.toISOString(),
    duracaoMin: partida.duracaoMin,
    local: partida.local,
    vagas: partida.vagas,
    minimo: partida.minimo,
    quantosConfirmados: vista.quantosConfirmados,
    vagasRestantes: vista.vagasRestantes,
    faltamParaOMinimo: vista.faltamParaOMinimo,
    situacao: vista.situacao,
    prazoParaFechar: partida.prazoParaFechar.toISOString(),
    prazoParaDesistir: partida.prazoParaDesistir.toISOString(),
    precoCentavos: partida.precoCentavos,
    publica: partida.publica,
  };
}

export function paraPartidaDaApi(vista: PartidaVista): PartidaDaApi {
  return {
    ...paraResumoDaApi(vista),
    souAdmin: vista.souAdmin,
    souOrganizador: vista.souOrganizador,
    souConfirmado: vista.souConfirmado,
    organizador: vista.organizador,
    confirmados:
      vista.confirmados?.map(({ pessoaId, nome, eu, podeRemover, posicoes }) => ({
        pessoa: pessoaId,
        nome,
        eu,
        podeRemover,
        posicoes,
      })) ?? null,
    fila: vista.fila?.map(paraJogadorDaApi) ?? null,
    quemAssume: vista.quemAssume,
    orientacoes: vista.orientacoes,
    minha: vista.minha && {
      ...vista.minha,
      pedidoEm: vista.minha.pedidoEm?.toISOString() ?? null,
      conviteAte: vista.minha.conviteAte?.toISOString() ?? null,
    },
    pedidosPendentes: vista.pedidosPendentes,
    convidados: vista.convidados?.map(paraPessoaDaApi) ?? null,
    coOrganizadores: vista.coOrganizadores?.map(paraPessoaDaApi) ?? null,
    outroJogo: vista.outroJogo && paraOutroJogo(vista.outroJogo),
    vaiSairDe: vista.vaiSairDe.map(paraOutroJogo),
  };
}

export function paraMeuHorario({ joga, sai }: NoHorario): MeuHorario {
  return { outroJogo: joga && paraOutroJogo(joga), vaiSairDe: sai.map(paraOutroJogo) };
}

function paraOutroJogo({ partida, minha }: LugarEmPartida): OutroJogo {
  return {
    codigo: partida.codigo,
    modalidade: partida.modalidade,
    formato: partida.formato,
    inicio: partida.inicio.toISOString(),
    duracaoMin: partida.duracaoMin,
    situacao: minha.situacao as OutroJogo['situacao'],
  };
}

function paraPessoaDaApi({ pessoaId, nome, eu }: PessoaNaPartidaVista): PessoaNaPartida {
  return { pessoa: pessoaId, nome, eu };
}

function paraJogadorDaApi(jogador: Jogador): JogadorNaPartida {
  return { ...paraPessoaDaApi(jogador), podeRemover: jogador.podeRemover };
}
