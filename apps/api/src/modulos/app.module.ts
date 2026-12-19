import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { FiltroDeErros } from '../adaptadores/entrada/http/filtro-de-erros.js';
import { SaudeController } from '../adaptadores/entrada/http/saude.controller.js';
import { BancoModule } from './banco.module.js';
import { ConfiguracaoModule } from './configuracao.module.js';
import { ContaModule } from './conta.module.js';
import { RelogioModule } from './relogio.module.js';
import { TempoModule } from './tempo.module.js';

@Module({
  imports: [ConfiguracaoModule, TempoModule, BancoModule, RelogioModule, ContaModule],
  controllers: [SaudeController],
  providers: [{ provide: APP_FILTER, useClass: FiltroDeErros }],
})
export class AppModule {}
