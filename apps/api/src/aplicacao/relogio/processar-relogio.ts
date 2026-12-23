import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { FilaDeTarefas, TarefaAgendada } from '../portas/fila-de-tarefas.js';
import type { MonitorDoRelogio } from '../portas/monitor-do-relogio.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';

const MINUTO_MS = 60_000;
/** Quanto esperar depois de cada falha. Cobre umas 8 horas com um serviço de fora parado. */
const ESPERAS_APOS_FALHA_MS = [1, 5, 30, 2 * 60, 6 * 60].map((minutos) => minutos * MINUTO_MS);
export const LIMITE_POR_EXECUCAO = 100;

export interface ResultadoDoRelogio {
  processadas: number;
  falhas: number;
}

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  fila: FilaDeTarefas;
  executores: ExecutorDeTarefa[];
  monitor: MonitorDoRelogio;
  /** Apaga o que venceu. Uma falha não atrapalha as tarefas. */
  limpar?: (agora: Date) => Promise<void>;
  limite?: number;
}

/**
 * Executa as tarefas agendadas que já venceram, da mais antiga para a mais nova. Roda a cada
 * minuto (documento 14, seção 5.5).
 */
export class ProcessarRelogio {
  private readonly limite: number;

  constructor(private readonly deps: Dependencias) {
    this.limite = deps.limite ?? LIMITE_POR_EXECUCAO;
  }

  async executar(): Promise<ResultadoDoRelogio> {
    const agora = this.deps.relogio.agora();
    const resultado: ResultadoDoRelogio = { processadas: 0, falhas: 0 };

    while (resultado.processadas + resultado.falhas < this.limite) {
      const desfecho = await this.processarProxima(agora);
      if (desfecho === 'nada a fazer') {
        break;
      }
      resultado[desfecho] += 1;
    }

    await this.limpar(agora);
    await this.avisarMonitor();
    return resultado;
  }

  /** Cada tarefa tem a sua transação: a falha de uma não desfaz as outras. */
  private async processarProxima(agora: Date): Promise<keyof ResultadoDoRelogio | 'nada a fazer'> {
    const emAndamento: { tarefa: TarefaAgendada | null } = { tarefa: null };

    try {
      await this.deps.transacao.executar(async () => {
        const tarefa = await this.deps.fila.pegarProximaVencida(agora);
        emAndamento.tarefa = tarefa;
        if (!tarefa) {
          return;
        }
        // Marca antes de executar: se o executor agendar de novo com a mesma chave, nasce uma
        // tarefa nova, em vez de substituir esta, que está acabando. Um erro desfaz os dois.
        await this.deps.fila.marcarFeita(tarefa.id, agora);
        await this.executorDe(tarefa.tipo).executar(tarefa.dados, agora);
      });
    } catch (erro) {
      const { tarefa } = emAndamento;
      if (!tarefa) {
        throw erro; // Nem chegou a pegar uma tarefa: o problema é no banco, não nela.
      }
      await this.registrarFalha(tarefa, erro, agora);
      return 'falhas';
    }

    return emAndamento.tarefa ? 'processadas' : 'nada a fazer';
  }

  private executorDe(tipo: string): ExecutorDeTarefa {
    const executor = this.deps.executores.find((candidato) => candidato.tipo === tipo);
    if (!executor) {
      throw new Error(`Tarefa do tipo '${tipo}' sem executor`);
    }
    return executor;
  }

  private async registrarFalha(tarefa: TarefaAgendada, erro: unknown, agora: Date): Promise<void> {
    const espera = ESPERAS_APOS_FALHA_MS.at(tarefa.tentativas);
    const proximaTentativaEm = espera ? new Date(agora.getTime() + espera) : null;

    await this.deps.transacao.executar(() =>
      this.deps.fila.registrarFalha(tarefa.id, mensagemDe(erro), proximaTentativaEm),
    );
  }

  private async limpar(agora: Date): Promise<void> {
    try {
      await this.deps.limpar?.(agora);
    } catch (erro) {
      console.error(`A limpeza do relógio falhou: ${mensagemDe(erro)}`);
    }
  }

  private async avisarMonitor(): Promise<void> {
    try {
      await this.deps.monitor.avisarExecucao();
    } catch (erro) {
      console.error(`O monitor do relógio não respondeu: ${mensagemDe(erro)}`);
    }
  }
}

function mensagemDe(erro: unknown): string {
  return erro instanceof Error ? erro.message : String(erro);
}
