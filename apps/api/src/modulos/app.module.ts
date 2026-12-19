import { Module } from '@nestjs/common';
import { SaudeController } from '../adaptadores/entrada/http/saude.controller.js';
import { ConfiguracaoModule } from './configuracao.module.js';

@Module({
  imports: [ConfiguracaoModule],
  controllers: [SaudeController],
})
export class AppModule {}
