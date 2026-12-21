import { Body, Controller, Inject, Post } from '@nestjs/common';
import type { PedidoDeCadastro, RespostaDeLogin } from '@voleka/contratos';
import { CadastrarPessoa } from '../../../aplicacao/conta/cadastrar-pessoa.js';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import { lerTextos } from './ler-corpo.js';
import { paraRespostaDeLogin } from './para-resposta-de-login.js';

@Controller('cadastro')
export class CadastroController {
  constructor(
    private readonly cadastrarPessoa: CadastrarPessoa,
    @Inject(CONFIGURACAO) private readonly configuracao: Configuracao,
  ) {}

  @Post()
  async cadastrar(@Body() corpo: unknown): Promise<RespostaDeLogin> {
    const pedido: PedidoDeCadastro = lerTextos(
      corpo,
      'tokenDeCadastro',
      'nome',
      'telefone',
      'dataDeNascimento',
      'altura',
      'versaoDosTermos',
    );
    const resultado = await this.cadastrarPessoa.executar(pedido);
    return paraRespostaDeLogin(resultado, this.configuracao.emailsRoot);
  }
}
