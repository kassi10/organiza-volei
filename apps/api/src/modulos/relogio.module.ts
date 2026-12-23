import { Module } from '@nestjs/common';
import { RelogioController } from '../adaptadores/entrada/relogio/relogio.controller.js';
import { MonitorHealthchecks } from '../adaptadores/saida/monitor/monitor-healthchecks.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { FilaPostgres } from '../adaptadores/saida/postgres/fila-postgres.js';
import { AvisarDosPedidos } from '../aplicacao/avisos/avisar-dos-pedidos.js';
import { EnviarEmailDeAviso } from '../aplicacao/avisos/enviar-email-de-aviso.js';
import { EnviarNotificacaoDeAviso } from '../aplicacao/avisos/enviar-notificacao-de-aviso.js';
import { LembrarDosPedidos } from '../aplicacao/avisos/lembrar-dos-pedidos.js';
import { MeuSino } from '../aplicacao/avisos/meu-sino.js';
import { EsquecerCodigo } from '../aplicacao/login/esquecer-codigo.js';
import { VencerConvite } from '../aplicacao/participacao/vencer-convite.js';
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
import { AvisosModule } from './avisos.module.js';
import { LoginModule } from './login.module.js';
import { PartidaModule } from './partida.module.js';

@Module({
  imports: [AvisosModule, LoginModule, PartidaModule],
  controllers: [RelogioController],
  providers: [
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
      inject: [
        EsquecerCodigo,
        AvisarDosPedidos,
        LembrarDosPedidos,
        EnviarEmailDeAviso,
        EnviarNotificacaoDeAviso,
        VencerConvite,
      ],
      useFactory: (...executores: ExecutorDeTarefa[]) => executores,
    },
    {
      provide: ProcessarRelogio,
      inject: [
        RELOGIO,
        TRANSACAO,
        FILA_DE_TAREFAS,
        EXECUTORES_DE_TAREFA,
        MONITOR_DO_RELOGIO,
        MeuSino,
      ],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        fila: FilaDeTarefas,
        executores: ExecutorDeTarefa[],
        monitor: MonitorDoRelogio,
        sino: MeuSino,
      ) =>
        new ProcessarRelogio({
          relogio,
          transacao,
          fila,
          executores,
          monitor,
          limpar: (agora) => sino.apagarVencidas(agora),
        }),
    },
  ],
})
export class RelogioModule {}
