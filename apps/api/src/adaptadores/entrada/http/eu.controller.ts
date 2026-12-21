import { Body, Controller, Get, Inject, Patch, UseGuards } from '@nestjs/common';
import type { EdicaoDoPerfil, PessoaLogada } from '@voleka/contratos';
import { EditarPerfil } from '../../../aplicacao/conta/editar-perfil.js';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerTextos } from './ler-corpo.js';
import { paraPessoaLogada } from './para-pessoa-logada.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

@Controller('eu')
@UseGuards(SessaoGuard)
export class EuController {
  constructor(
    private readonly editarPerfil: EditarPerfil,
    @Inject(CONFIGURACAO) private readonly configuracao: Configuracao,
  ) {}

  @Get()
  ver(@QuemEstaLogado() pessoa: Pessoa): PessoaLogada {
    return paraPessoaLogada(pessoa, this.configuracao.emailsRoot);
  }

  @Patch()
  async editar(@QuemEstaLogado() pessoa: Pessoa, @Body() corpo: unknown): Promise<PessoaLogada> {
    const dados: EdicaoDoPerfil = lerTextos(corpo, 'nome', 'telefone', 'altura');
    const editada = await this.editarPerfil.executar(pessoa.id, dados);
    return paraPessoaLogada(editada, this.configuracao.emailsRoot);
  }
}
