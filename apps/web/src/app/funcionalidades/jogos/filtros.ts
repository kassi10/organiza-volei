import type { Params } from '@angular/router';
import type { FiltroDaLista, Periodo } from '@voleka/contratos';
import { formatarDia, instanteDe } from '../../compartilhado/partida/horario';
import {
  NOME_CURTO_DA_MODALIDADE,
  NOME_DA_CATEGORIA,
  NOME_DO_NIVEL,
} from '../../compartilhado/partida/nomes';

export const NOME_DO_DIA = { hoje: 'Hoje', amanha: 'Amanhã', '7dias': 'Próximos 7 dias' };

export const NOME_DO_PERIODO: Record<Periodo, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
};

/** Na ordem em que aparecem marcados na tela. */
const NOMES: Record<keyof FiltroDaLista, Record<string, string>> = {
  modalidade: NOME_CURTO_DA_MODALIDADE,
  categoria: NOME_DA_CATEGORIA,
  nivel: NOME_DO_NIVEL,
  dia: NOME_DO_DIA,
  periodo: NOME_DO_PERIODO,
};
const CAMPOS = Object.keys(NOMES) as (keyof FiltroDaLista)[];

/** Lê os filtros do endereço. O que não existe fica de fora: o link pode ser antigo ou digitado. */
export function lerFiltro(parametros: Params): FiltroDaLista {
  const validos = CAMPOS.filter((campo) => nomeDe(campo, parametros[campo]) !== null);
  return Object.fromEntries(validos.map((campo) => [campo, parametros[campo]]));
}

export interface FiltroMarcado {
  campo: keyof FiltroDaLista;
  nome: string;
}

export function filtrosMarcados(filtro: FiltroDaLista): FiltroMarcado[] {
  return CAMPOS.flatMap((campo) => {
    const nome = nomeDe(campo, filtro[campo]);
    return nome === null ? [] : [{ campo, nome }];
  });
}

/** O dia escolhido é uma data, e não "hoje" ou "amanhã". */
export function ehData(dia: unknown): dia is string {
  return typeof dia === 'string' && /^2\d{3}-/.test(dia) && instanteDe(dia, '12:00') !== null;
}

function nomeDe(campo: keyof FiltroDaLista, valor: unknown): string | null {
  if (typeof valor !== 'string') {
    return null;
  }
  if (Object.hasOwn(NOMES[campo], valor)) {
    return NOMES[campo][valor];
  }
  return campo === 'dia' && ehData(valor)
    ? formatarDia(instanteDe(valor, '12:00')!.toISOString())
    : null;
}
