import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import type { NotificacaoDaApi, NotificacoesNovas } from '@voleka/contratos';
import { MeuSino } from '../../../aplicacao/avisos/meu-sino.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerTextos, valorErrado } from './ler-corpo.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

/** O sino de quem está logado (RN-133). */
@Controller('notificacoes')
@UseGuards(SessaoGuard)
export class NotificacoesController {
  constructor(private readonly sino: MeuSino) {}

  @Get()
  async ultimas(@QuemEstaLogado() pessoa: Pessoa): Promise<NotificacaoDaApi[]> {
    return (await this.sino.ultimas(pessoa.id)).map(({ criadaEm, lida, ...resto }) => ({
      ...resto,
      criadaEm: criadaEm.toISOString(),
      nova: !lida,
    }));
  }

  @Get('novas')
  async novas(@QuemEstaLogado() pessoa: Pessoa): Promise<NotificacoesNovas> {
    return { quantas: await this.sino.quantasNovas(pessoa.id) };
  }

  @Post('lidas')
  @HttpCode(204)
  async marcarLidas(@QuemEstaLogado() pessoa: Pessoa, @Body() corpo: unknown): Promise<void> {
    const ate = new Date(lerTextos(corpo, 'ate').ate);
    if (Number.isNaN(ate.getTime())) {
      throw valorErrado('ate');
    }
    await this.sino.marcarLidas(pessoa.id, ate);
  }
}
