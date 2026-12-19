import { Global, Module } from '@nestjs/common';
import { RelogioDoSistema } from '../adaptadores/saida/relogio/relogio-do-sistema.js';
import { RELOGIO } from '../aplicacao/portas/relogio.js';

/** A hora certa, para toda funcionalidade. */
@Global()
@Module({
  providers: [{ provide: RELOGIO, useClass: RelogioDoSistema }],
  exports: [RELOGIO],
})
export class TempoModule {}
