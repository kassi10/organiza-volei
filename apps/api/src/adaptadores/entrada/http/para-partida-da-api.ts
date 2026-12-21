import type { PartidaDaApi } from '@voleka/contratos';
import type { PartidaVista } from '../../../aplicacao/partida/partida-vista.js';

/** Campo por campo, para um dado novo da partida nunca sair sem alguém decidir. */
export function paraPartidaDaApi({ partida, ...vista }: PartidaVista): PartidaDaApi {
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
    souAdmin: vista.souAdmin,
    souConfirmado: vista.souConfirmado,
    organizador: vista.organizador,
    confirmados: vista.confirmados,
    orientacoes: vista.orientacoes,
  };
}
