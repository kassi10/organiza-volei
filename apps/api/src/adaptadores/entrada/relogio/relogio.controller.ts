import { Controller, HttpCode, Logger, Post, UseGuards } from '@nestjs/common';
import {
  ProcessarRelogio,
  type ResultadoDoRelogio,
} from '../../../aplicacao/relogio/processar-relogio.js';
import { SegredoDoRelogioGuard } from './segredo-do-relogio.guard.js';

/** Chamado pelo banco a cada minuto (documento 14, seção 5.5). */
@Controller('interno/relogio')
@UseGuards(SegredoDoRelogioGuard)
export class RelogioController {
  private readonly logger = new Logger(RelogioController.name);

  constructor(private readonly processarRelogio: ProcessarRelogio) {}

  @Post()
  @HttpCode(200)
  async processar(): Promise<ResultadoDoRelogio> {
    const resultado = await this.processarRelogio.executar();
    this.logger.log(
      `POST /interno/relogio: ${resultado.processadas} processadas, ${resultado.falhas} falhas`,
    );
    return resultado;
  }
}
