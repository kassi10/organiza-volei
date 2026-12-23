import { Body, Controller, Delete, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import type { PartidaDaApi } from '@voleka/contratos';
import { MinhaParticipacao } from '../../../aplicacao/participacao/minha-participacao.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerObjeto, lerTextos } from './ler-corpo.js';
import { lerPosicoes } from './ler-posicoes.js';
import { paraPartidaDaApi } from './para-partida-da-api.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

@Controller('partidas/:codigo')
@UseGuards(SessaoGuard)
export class MinhaParticipacaoController {
  constructor(private readonly minha: MinhaParticipacao) {}

  @Post('pedido')
  @HttpCode(200)
  async pedir(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const { mensagem } = lerTextos(corpo, 'mensagem');
    const posicoes = lerPosicoes(lerObjeto(corpo, 'corpo').posicoes);
    return paraPartidaDaApi(await this.minha.pedir(pessoa.id, codigo, { posicoes, mensagem }));
  }

  @Delete('pedido')
  async sair(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
  ): Promise<PartidaDaApi> {
    return paraPartidaDaApi(await this.minha.sair(pessoa.id, codigo));
  }

  /** O fixo confirma que vai. */
  @Post('presenca')
  @HttpCode(200)
  async confirmar(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const posicoes = lerPosicoes(lerObjeto(corpo, 'corpo').posicoes);
    return paraPartidaDaApi(await this.minha.confirmar(pessoa.id, codigo, posicoes));
  }

  /** O fixo avisa que não vai. */
  @Delete('presenca')
  async recusarConvite(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
  ): Promise<PartidaDaApi> {
    return paraPartidaDaApi(await this.minha.recusarConvite(pessoa.id, codigo));
  }

  @Post('desistencia')
  @HttpCode(200)
  async desistir(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const { justificativa } = lerTextos(corpo, 'justificativa');
    return paraPartidaDaApi(await this.minha.desistir(pessoa.id, codigo, justificativa));
  }

  @Put('posicao')
  async mudarPosicao(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const posicoes = lerPosicoes(lerObjeto(corpo, 'corpo').posicoes);
    return paraPartidaDaApi(await this.minha.mudarPosicao(pessoa.id, codigo, posicoes));
  }
}
