import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { ChaveDosAvisos, InscricaoDeAviso } from '@voleka/contratos';
import { Aparelhos } from '../../../aplicacao/avisos/aparelhos.js';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import { ehEnderecoDeNotificacao } from '../../../dominio/avisos/endereco-de-notificacao.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerObjeto, valorErrado } from './ler-corpo.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

/** 65 bytes, o primeiro sempre 4, e 16 bytes, como a norma do Web Push manda. */
const P256DH = /^B[\w-]{86}$/;
const AUTH = /^[\w-]{22}$/;

/** A permissão de notificação de cada aparelho (documento 14, seção 5.6). */
@Controller('avisos')
export class AvisosController {
  constructor(
    private readonly aparelhos: Aparelhos,
    @Inject(CONFIGURACAO) private readonly configuracao: Configuracao,
  ) {}

  @Get('chave')
  chave(): ChaveDosAvisos {
    return { chave: this.configuracao.chavesDeNotificacao?.publica ?? null };
  }

  @Post('inscricao')
  @HttpCode(204)
  @UseGuards(SessaoGuard)
  async inscrever(@QuemEstaLogado() pessoa: Pessoa, @Body() corpo: unknown): Promise<void> {
    if (!this.configuracao.chavesDeNotificacao) {
      throw new NotFoundException('Este servidor não manda notificações');
    }
    await this.aparelhos.inscrever(pessoa.id, lerInscricao(corpo));
  }

  @Delete('inscricao')
  @HttpCode(204)
  @UseGuards(SessaoGuard)
  async esquecer(@QuemEstaLogado() pessoa: Pessoa, @Body() corpo: unknown): Promise<void> {
    const endereco = lerTexto(corpo, 'endereco', ehEnderecoDeNotificacao);
    await this.aparelhos.esquecer(pessoa.id, endereco);
  }
}

function lerInscricao(corpo: unknown): InscricaoDeAviso {
  return {
    endereco: lerTexto(corpo, 'endereco', ehEnderecoDeNotificacao),
    p256dh: lerTexto(corpo, 'p256dh', (texto) => P256DH.test(texto)),
    auth: lerTexto(corpo, 'auth', (texto) => AUTH.test(texto)),
  };
}

function lerTexto(corpo: unknown, campo: string, serve: (texto: string) => boolean): string {
  const valor = lerObjeto(corpo, 'corpo')[campo];
  if (typeof valor !== 'string' || !serve(valor)) {
    throw valorErrado(campo);
  }
  return valor;
}
