import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import type { RespostaDeLogin } from '@voleka/contratos';
import type { Request } from 'express';
import { EntrarComCodigo } from '../../../aplicacao/login/entrar-com-codigo.js';
import { EntrarComGoogle } from '../../../aplicacao/login/entrar-com-google.js';
import { PedirCodigo } from '../../../aplicacao/login/pedir-codigo.js';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import { ipDoPedido } from './ip-do-pedido.js';
import { lerTextos } from './ler-corpo.js';
import { paraRespostaDeLogin } from './para-resposta-de-login.js';

@Controller('login')
export class LoginController {
  constructor(
    private readonly pedirCodigo: PedirCodigo,
    private readonly entrarComCodigo: EntrarComCodigo,
    private readonly entrarComGoogle: EntrarComGoogle,
    @Inject(CONFIGURACAO) private readonly configuracao: Configuracao,
  ) {}

  @Post('codigo')
  @HttpCode(202)
  async pedir(@Body() corpo: unknown, @Req() requisicao: Request): Promise<void> {
    const { email } = lerTextos(corpo, 'email');
    await this.pedirCodigo.executar({ email, ip: ipDoPedido(requisicao) });
  }

  @Post('codigo/conferir')
  @HttpCode(200)
  async conferir(@Body() corpo: unknown): Promise<RespostaDeLogin> {
    const dados = lerTextos(corpo, 'email', 'codigo');
    const resultado = await this.entrarComCodigo.executar(dados);
    return paraRespostaDeLogin(resultado, this.configuracao.emailsRoot);
  }

  @Post('google')
  @HttpCode(200)
  async google(@Body() corpo: unknown): Promise<RespostaDeLogin> {
    const { credencial } = lerTextos(corpo, 'credencial');
    const resultado = await this.entrarComGoogle.executar(credencial);
    return paraRespostaDeLogin(resultado, this.configuracao.emailsRoot);
  }
}
