import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { IdentificarSessao } from '../../../aplicacao/login/identificar-sessao.js';
import { lerToken, type RequisicaoComSessao } from './sessao.guard.js';

/** Guarda a pessoa se ela está logada, e deixa passar também quem não está (RN-02). */
@Injectable()
export class SessaoOpcionalGuard implements CanActivate {
  constructor(private readonly identificarSessao: IdentificarSessao) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const requisicao = contexto.switchToHttp().getRequest<RequisicaoComSessao>();
    const token = lerToken(requisicao);
    const pessoa = token ? await this.identificarSessao.executar(token) : null;
    requisicao.pessoa = pessoa ?? undefined;
    return true;
  }
}
