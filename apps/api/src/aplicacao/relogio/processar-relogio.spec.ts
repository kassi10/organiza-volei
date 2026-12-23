import { FilaEmMemoria } from '../../../test/fakes/fila-em-memoria.js';
import { RelogioFalso } from '../../../test/fakes/relogio-falso.js';
import { TransacaoFalsa } from '../../../test/fakes/transacao-falsa.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { TarefaAgendada } from '../portas/fila-de-tarefas.js';
import type { MonitorDoRelogio } from '../portas/monitor-do-relogio.js';
import { ProcessarRelogio } from './processar-relogio.js';

const AGORA = '2026-12-04T10:06:00Z';

class ExecutorDeTeste implements ExecutorDeTarefa {
  readonly tipo = 'teste';
  readonly executadas: unknown[] = [];

  async executar(dados: Record<string, unknown>): Promise<void> {
    this.executadas.push(dados.id);
  }
}

class ExecutorComErro implements ExecutorDeTarefa {
  readonly tipo = 'teste';

  async executar(): Promise<void> {
    throw new Error('deu errado');
  }
}

class MonitorDeTeste implements MonitorDoRelogio {
  avisos = 0;

  async avisarExecucao(): Promise<void> {
    this.avisos += 1;
  }
}

/** O id da tarefa é o horário, para os testes lerem a ordem direto. */
function tarefa(hora: string, outros: Partial<TarefaAgendada> = {}): TarefaAgendada {
  return {
    id: hora,
    tipo: 'teste',
    venceEm: new Date(`2026-12-04T${hora}:00Z`),
    dados: { id: hora },
    tentativas: 0,
    ...outros,
  };
}

function montar(
  tarefas: TarefaAgendada[],
  opcoes: { executor?: ExecutorDeTarefa; monitor?: MonitorDoRelogio; limite?: number } = {},
) {
  const fila = new FilaEmMemoria(tarefas);
  const processar = new ProcessarRelogio({
    relogio: new RelogioFalso(AGORA),
    transacao: new TransacaoFalsa(),
    fila,
    executores: [opcoes.executor ?? new ExecutorDeTeste()],
    monitor: opcoes.monitor ?? new MonitorDeTeste(),
    limite: opcoes.limite,
  });
  return { fila, processar };
}

describe('ProcessarRelogio', () => {
  it('limpa o que venceu, e uma falha na limpeza não atrapalha as tarefas', async () => {
    const fila = new FilaEmMemoria([]);
    const limpar = vi.fn().mockRejectedValue(new Error('banco fora'));
    const erro = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const processar = new ProcessarRelogio({
      relogio: new RelogioFalso(AGORA),
      transacao: new TransacaoFalsa(),
      fila,
      executores: [],
      monitor: new MonitorDeTeste(),
      limpar,
    });
    expect(await processar.executar()).toEqual({ processadas: 0, falhas: 0 });
    expect(limpar).toHaveBeenCalledOnce();
    erro.mockRestore();
  });

  it('executa só as tarefas vencidas, da mais antiga para a mais nova', async () => {
    const executor = new ExecutorDeTeste();
    const { processar } = montar([tarefa('10:05'), tarefa('10:00'), tarefa('10:10')], { executor });

    const resultado = await processar.executar();

    expect(executor.executadas).toEqual(['10:00', '10:05']);
    expect(resultado).toEqual({ processadas: 2, falhas: 0 });
  });

  it('recupera o atraso: processa tarefas vencidas há horas, da mais antiga para a mais nova', async () => {
    const executor = new ExecutorDeTeste();
    const { processar } = montar([tarefa('09:59'), tarefa('06:00'), tarefa('07:30')], { executor });

    await processar.executar();

    expect(executor.executadas).toEqual(['06:00', '07:30', '09:59']);
  });

  it('tarefa com erro é tentada de novo 1 minuto depois', async () => {
    const { fila, processar } = montar([tarefa('10:00')], { executor: new ExecutorComErro() });

    const resultado = await processar.executar();

    expect(fila.falhas).toEqual([
      { id: '10:00', erro: 'deu errado', proximaTentativaEm: new Date('2026-12-04T10:07:00Z') },
    ]);
    expect(resultado).toEqual({ processadas: 0, falhas: 1 });
  });

  it.each([
    [1, '10:11'],
    [2, '10:36'],
    [3, '12:06'],
    [4, '16:06'],
  ])('com %i falhas antes, espera mais: até às %s', async (tentativas, hora) => {
    const { fila, processar } = montar([tarefa('10:00', { tentativas })], {
      executor: new ExecutorComErro(),
    });

    await processar.executar();

    expect(fila.falhas[0].proximaTentativaEm).toEqual(new Date(`2026-12-04T${hora}:00Z`));
  });

  it('na sexta falha a tarefa desiste', async () => {
    const { fila, processar } = montar([tarefa('10:00', { tentativas: 5 })], {
      executor: new ExecutorComErro(),
    });

    await processar.executar();

    expect(fila.falhas).toEqual([{ id: '10:00', erro: 'deu errado', proximaTentativaEm: null }]);
  });

  it('tipo sem executor conta como falha', async () => {
    const { fila, processar } = montar([tarefa('10:00', { tipo: 'desconhecido' })]);

    const resultado = await processar.executar();

    expect(fila.falhas[0].erro).toContain('sem executor');
    expect(resultado).toEqual({ processadas: 0, falhas: 1 });
  });

  it('respeita o limite por execução', async () => {
    const executor = new ExecutorDeTeste();
    const { processar } = montar([tarefa('10:00'), tarefa('10:01'), tarefa('10:02')], {
      executor,
      limite: 2,
    });

    await processar.executar();

    expect(executor.executadas).toEqual(['10:00', '10:01']);
  });

  it('avisa o monitor a cada execução, mesmo sem tarefas', async () => {
    const monitor = new MonitorDeTeste();
    const { processar } = montar([], { monitor });

    await processar.executar();

    expect(monitor.avisos).toBe(1);
  });

  it('falha do monitor não derruba o relógio', async () => {
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {});
    const monitor = { avisarExecucao: () => Promise.reject(new Error('fora do ar')) };
    const { processar } = montar([tarefa('10:00')], { monitor });

    await expect(processar.executar()).resolves.toEqual({ processadas: 1, falhas: 0 });

    expect(registro).toHaveBeenCalledOnce();
    registro.mockRestore();
  });
});
