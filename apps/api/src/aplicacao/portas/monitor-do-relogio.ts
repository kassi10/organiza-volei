/** Avisa, de fora do app, que o relógio está rodando. Se os avisos pararem, o criador é alertado. */
export interface MonitorDoRelogio {
  avisarExecucao(): Promise<void>;
}

export const MONITOR_DO_RELOGIO = Symbol('MonitorDoRelogio');
