/** O número dos últimos 7 dias e o dos 7 anteriores (D-120). */
export interface NumeroDaSemana {
  semana: number;
  anterior: number;
}

/** O painel do root: só contagens, nunca dados de uma pessoa (RN-119 e D-120). */
export interface Painel {
  cadastros: { total: number; novos: NumeroDaSemana };
  /** Pessoas que usaram o app logadas nos últimos 7 e 30 dias. */
  ativos: { semana: number; mes: number };
  jogosAgora: { abertos: number; confirmados: number; aguardando: number };
  jogosCriados: NumeroDaSemana;
  organizadores: { total: number; recorrentes: number };
  pedidos: { feitos: NumeroDaSemana; aprovados: NumeroDaSemana };
}
