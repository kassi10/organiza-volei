import { Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Sair } from '../../../aplicacao/login/sair.js';
import { lerToken } from './sessao.guard.js';

/** Sem SessaoGuard: sair de uma sessão que já acabou também dá certo. */
@Controller('sair')
export class SairController {
  constructor(private readonly sair: Sair) {}

  @Post()
  @HttpCode(204)
  async encerrar(@Req() requisicao: Request): Promise<void> {
    await this.sair.executar(lerToken(requisicao));
  }
}
