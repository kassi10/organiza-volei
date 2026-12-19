import { timingSafeEqual } from 'node:crypto';
import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';

export const CABECALHO_DO_SEGREDO = 'X-Relogio-Segredo';

/** Só o banco (pg_cron) conhece o segredo e pode chamar o relógio. */
@Injectable()
export class SegredoDoRelogioGuard implements CanActivate {
  constructor(@Inject(CONFIGURACAO) private readonly configuracao: Configuracao) {}

  canActivate(contexto: ExecutionContext): boolean {
    const recebido = contexto.switchToHttp().getRequest<Request>().get(CABECALHO_DO_SEGREDO) ?? '';
    if (!iguais(recebido, this.configuracao.segredoDoRelogio)) {
      throw new UnauthorizedException();
    }
    return true;
  }
}

/** Compara em tempo constante, para a demora da resposta não revelar o segredo aos poucos. */
function iguais(recebido: string, esperado: string): boolean {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
