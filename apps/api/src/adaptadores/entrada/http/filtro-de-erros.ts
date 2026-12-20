import { type ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { ErroDaApi } from '@voleka/contratos';
import type { Response } from 'express';
import { type CodigoDeErro, ErroDeRegra } from '../../../dominio/comum/erro-de-regra.js';

/** Os outros códigos respondem 422: o pedido chegou bem, mas uma regra não deixa. */
const HTTP_DIFERENTE: Partial<Record<CodigoDeErro, HttpStatus>> = {
  AGUARDE_PARA_REENVIAR: HttpStatus.TOO_MANY_REQUESTS,
  MUITOS_CODIGOS: HttpStatus.TOO_MANY_REQUESTS,
  MUITOS_CODIGOS_HOJE: HttpStatus.TOO_MANY_REQUESTS,
  EMAIL_LOTADO: HttpStatus.TOO_MANY_REQUESTS,
  EMAIL_NAO_ENVIADO: HttpStatus.SERVICE_UNAVAILABLE,
  MUITAS_PARTIDAS: HttpStatus.TOO_MANY_REQUESTS,
  PARTIDA_NAO_ENCONTRADA: HttpStatus.NOT_FOUND,
  MUITOS_PEDIDOS: HttpStatus.TOO_MANY_REQUESTS,
  MUITAS_BUSCAS: HttpStatus.TOO_MANY_REQUESTS,
  SO_QUEM_ORGANIZA: HttpStatus.FORBIDDEN,
  SO_O_ORGANIZADOR: HttpStatus.FORBIDDEN,
};

/** Regra impedida vira código e mensagem. O resto segue o Nest: erro inesperado é 500 sem detalhes. */
@Catch()
export class FiltroDeErros extends BaseExceptionFilter {
  override catch(erro: unknown, host: ArgumentsHost): void {
    if (!(erro instanceof ErroDeRegra)) {
      super.catch(erro, host);
      return;
    }
    const corpo: ErroDaApi = { codigo: erro.codigo, mensagem: erro.message };
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(HTTP_DIFERENTE[erro.codigo] ?? HttpStatus.UNPROCESSABLE_ENTITY)
      .json(corpo);
  }
}
