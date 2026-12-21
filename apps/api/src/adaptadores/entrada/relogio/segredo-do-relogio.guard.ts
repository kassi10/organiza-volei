import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import { iguaisEmTempoConstante } from '../../iguais-em-tempo-constante.js';

export const CABECALHO_DO_SEGREDO = 'X-Relogio-Segredo';

/** Só o banco (pg_cron) conhece o segredo e pode chamar o relógio. */
@Injectable()
export class SegredoDoRelogioGuard implements CanActivate {
  constructor(@Inject(CONFIGURACAO) private readonly configuracao: Configuracao) {}

  canActivate(contexto: ExecutionContext): boolean {
    const recebido = contexto.switchToHttp().getRequest<Request>().get(CABECALHO_DO_SEGREDO) ?? '';
    if (!iguaisEmTempoConstante(recebido, this.configuracao.segredoDoRelogio)) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
