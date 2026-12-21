import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { IdentificarSessao } from '../../../aplicacao/login/identificar-sessao.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';

export type RequisicaoComSessao = Request & { pessoa?: Pessoa };

/** Só deixa passar quem está logado, e guarda a pessoa na requisição. */
@Injectable()
export class SessaoGuard implements CanActivate {
  constructor(private readonly identificarSessao: IdentificarSessao) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const requisicao = contexto.switchToHttp().getRequest<RequisicaoComSessao>();
    const pessoa = await this.identificarSessao.executar(lerToken(requisicao));
    if (!pessoa) {
      throw new UnauthorizedException();
    }
    requisicao.pessoa = pessoa;
    return true;
  }
}

/** O token do cabeçalho `Authorization: Bearer`, ou vazio. */
export function lerToken(requisicao: Request): string {
  const [, token = ''] = /^Bearer (\S+)$/i.exec(requisicao.get('Authorization') ?? '') ?? [];
  return token;
}
