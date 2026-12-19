import { Global, Module } from '@nestjs/common';
import { carregarConfiguracao, CONFIGURACAO } from '../configuracao.js';

@Global()
@Module({
  providers: [{ provide: CONFIGURACAO, useFactory: () => carregarConfiguracao(process.env) }],
  exports: [CONFIGURACAO],
})
export class ConfiguracaoModule {}
