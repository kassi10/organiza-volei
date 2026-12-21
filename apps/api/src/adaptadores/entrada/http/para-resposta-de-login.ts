import type { RespostaDeLogin } from '@voleka/contratos';
import type { ResultadoDoLogin } from '../../../aplicacao/login/concluir-login.js';
import { paraPessoaLogada } from './para-pessoa-logada.js';

export function paraRespostaDeLogin(
  resultado: ResultadoDoLogin,
  emailsRoot: readonly string[],
): RespostaDeLogin {
  return resultado.situacao === 'dentro'
    ? { ...resultado, pessoa: paraPessoaLogada(resultado.pessoa, emailsRoot) }
    : resultado;
}
