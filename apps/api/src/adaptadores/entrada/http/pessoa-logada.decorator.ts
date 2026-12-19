import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { RequisicaoComSessao } from './sessao.guard.js';

/** A pessoa que o SessaoGuard identificou. */
export const QuemEstaLogado = createParamDecorator((_: unknown, contexto: ExecutionContext) => {
  const { pessoa } = contexto.switchToHttp().getRequest<RequisicaoComSessao>();
  if (!pessoa) {
    throw new Error('Rota com @QuemEstaLogado() sem o SessaoGuard');
  }
  return pessoa;
});

/** A pessoa que o SessaoOpcionalGuard identificou, ou null sem login. */
export const QuemEstaVendo = createParamDecorator(
  (_: unknown, contexto: ExecutionContext) =>
    contexto.switchToHttp().getRequest<RequisicaoComSessao>().pessoa ?? null,
);
