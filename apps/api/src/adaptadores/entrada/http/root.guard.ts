import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ehRoot } from '../../../aplicacao/login/eh-root.js';
import { type Configuracao, CONFIGURACAO } from '../../../configuracao.js';
import type { RequisicaoComSessao } from './sessao.guard.js';

/** Só deixa passar o root (RN-119). Usar sempre depois do SessaoGuard, que descobre a pessoa. */
@Injectable()
export class RootGuard implements CanActivate {
  constructor(@Inject(CONFIGURACAO) private readonly configuracao: Configuracao) {}

  canActivate(contexto: ExecutionContext): boolean {
    const { pessoa } = contexto.switchToHttp().getRequest<RequisicaoComSessao>();
    if (!pessoa) {
      throw new UnauthorizedException();
    }
    if (!ehRoot(pessoa, this.configuracao.emailsRoot)) {
      throw new ForbiddenException();
    }
    return true;
  }
}
