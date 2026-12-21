import { Controller, Get, UseGuards } from '@nestjs/common';
import type { Painel } from '@voleka/contratos';
import { VerPainel } from '../../../aplicacao/painel/ver-painel.js';
import { RootGuard } from './root.guard.js';
import { SessaoGuard } from './sessao.guard.js';

/** Só o root vê, e só números (RN-119 e D-120). */
@Controller('painel')
@UseGuards(SessaoGuard, RootGuard)
export class PainelController {
  constructor(private readonly verPainel: VerPainel) {}

  @Get()
  ver(): Promise<Painel> {
    return this.verPainel.executar();
  }
}
