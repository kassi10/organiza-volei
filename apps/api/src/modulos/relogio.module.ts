import { Module } from '@nestjs/common';
import { RelogioController } from '../adaptadores/entrada/relogio/relogio.controller.js';
import { MonitorHealthchecks } from '../adaptadores/saida/monitor/monitor-healthchecks.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { FilaPostgres } from '../adaptadores/saida/postgres/fila-postgres.js';
import { RelogioDoSistema } from '../adaptadores/saida/relogio/relogio-do-sistema.js';
import {
  type ExecutorDeTarefa,
  EXECUTORES_DE_TAREFA,
} from '../aplicacao/portas/executor-de-tarefa.js';
import { FILA_DE_TAREFAS, type FilaDeTarefas } from '../aplicacao/portas/fila-de-tarefas.js';
import {
  MONITOR_DO_RELOGIO,
  type MonitorDoRelogio,
} from '../aplicacao/portas/monitor-do-relogio.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { ProcessarRelogio } from '../aplicacao/relogio/processar-relogio.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';

@Module({
  controllers: [RelogioController],
  providers: [
    { provide: RELOGIO, useClass: RelogioDoSistema },
    {
      provide: FILA_DE_TAREFAS,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new FilaPostgres(banco),
    },
    {
      provide: MONITOR_DO_RELOGIO,
      inject: [CONFIGURACAO],
      useFactory: (configuracao: Configuracao) =>
        new MonitorHealthchecks(configuracao.urlDoMonitor),
    },
    {
      // Cada funcionalidade acrescenta aqui os executores das suas tarefas agendadas.
      provide: EXECUTORES_DE_TAREFA,
      useFactory: (): ExecutorDeTarefa[] => [],
    },
    {
      provide: ProcessarRelogio,
      inject: [RELOGIO, TRANSACAO, FILA_DE_TAREFAS, EXECUTORES_DE_TAREFA, MONITOR_DO_RELOGIO],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        fila: FilaDeTarefas,
        executores: ExecutorDeTarefa[],
        monitor: MonitorDoRelogio,
      ) => new ProcessarRelogio({ relogio, transacao, fila, executores, monitor }),
    },
  ],
  exports: [RELOGIO],
})
export class RelogioModule {}
