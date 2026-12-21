import { HttpErrorResponse } from '@angular/common/http';
import type { ErroDaApi } from '@voleka/contratos';

/** O que mostrar para a pessoa quando uma chamada à API falha. */
export function mensagemDe(erro: unknown): string {
  const daApi = lerErro(erro);
  if (daApi) {
    return daApi.mensagem;
  }
  const houveResposta = erro instanceof HttpErrorResponse && erro.status !== 0;
  return houveResposta ? 'Algo deu errado. Tente de novo.' : 'Sem conexão. Tente de novo.';
}

/** O código da regra que impediu a ação, ou null se o erro foi outro. */
export function codigoDe(erro: unknown): string | null {
  return lerErro(erro)?.codigo ?? null;
}

function lerErro(erro: unknown): ErroDaApi | null {
  const corpo =
    erro instanceof HttpErrorResponse ? (erro.error as Partial<ErroDaApi> | null) : null;
  return corpo?.codigo && corpo.mensagem ? (corpo as ErroDaApi) : null;
}
