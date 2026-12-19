import { Module } from '@nestjs/common';
import { SaudeController } from '../adaptadores/entrada/http/saude.controller.js';
import { BancoModule } from './banco.module.js';
import { ConfiguracaoModule } from './configuracao.module.js';
import { RelogioModule } from './relogio.module.js';

@Module({
  imports: [ConfiguracaoModule, BancoModule, RelogioModule],
  controllers: [SaudeController],
})
export class AppModule {}
