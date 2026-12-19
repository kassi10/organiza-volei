import { Module } from '@nestjs/common';
import { SaudeController } from '../adaptadores/entrada/http/saude.controller.js';

@Module({
  controllers: [SaudeController],
})
export class AppModule {}
