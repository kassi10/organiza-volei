import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { AgendaPostgres } from '../adaptadores/saida/postgres/agenda-postgres.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { TransacaoPostgres } from '../adaptadores/saida/postgres/transacao-postgres.js';
import { AGENDA } from '../aplicacao/portas/agenda.js';
import { TRANSACAO } from '../aplicacao/portas/transacao.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';

/** O banco e as portas que toda funcionalidade usa: transação e agenda. */
@Global()
@Module({
  providers: [
    {
      provide: BancoPostgres,
      inject: [CONFIGURACAO],
      useFactory: (configuracao: Configuracao) => new BancoPostgres(configuracao.urlDoBanco),
    },
    {
      provide: TRANSACAO,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new TransacaoPostgres(banco),
    },
    {
      provide: AGENDA,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new AgendaPostgres(banco),
    },
  ],
  exports: [BancoPostgres, TRANSACAO, AGENDA],
})
export class BancoModule implements OnApplicationShutdown {
  constructor(private readonly banco: BancoPostgres) {}

  async onApplicationShutdown(): Promise<void> {
    await this.banco.encerrar();
  }
}
