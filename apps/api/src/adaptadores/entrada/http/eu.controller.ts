import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import type { PessoaLogada } from '@voleka/contratos';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { paraPessoaLogada } from './para-pessoa-logada.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

@Controller('eu')
@UseGuards(SessaoGuard)
export class EuController {
  constructor(@Inject(CONFIGURACAO) private readonly configuracao: Configuracao) {}

  @Get()
  ver(@QuemEstaLogado() pessoa: Pessoa): PessoaLogada {
    return paraPessoaLogada(pessoa, this.configuracao.emailsRoot);
  }
}
