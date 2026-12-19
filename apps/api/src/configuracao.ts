export interface Configuracao {
  urlDoBanco: string;
  segredoDoRelogio: string;
  urlDoMonitor: string | null;
  porta: number;
  origemDoSite: string;
}

export const CONFIGURACAO = Symbol('Configuracao');

const TAMANHO_MINIMO_DO_SEGREDO = 32;

/** Lê e confere as variáveis de ambiente. Lança erro se algo obrigatório faltar. */
export function carregarConfiguracao(env: NodeJS.ProcessEnv): Configuracao {
  const segredoDoRelogio = obrigatoria(env, 'RELOGIO_SEGREDO');
  if (segredoDoRelogio.length < TAMANHO_MINIMO_DO_SEGREDO) {
    throw new Error(
      `Configuração inválida: RELOGIO_SEGREDO precisa ter pelo menos ${TAMANHO_MINIMO_DO_SEGREDO} caracteres`,
    );
  }

  return {
    urlDoBanco: obrigatoria(env, 'DATABASE_URL'),
    segredoDoRelogio,
    urlDoMonitor: env.HEALTHCHECKS_URL || null,
    porta: Number(env.PORT || 3000),
    origemDoSite: obrigatoria(env, 'ORIGEM_DO_SITE'),
  };
}

function obrigatoria(env: NodeJS.ProcessEnv, nome: string): string {
  const valor = env[nome];
  if (!valor) {
    throw new Error(`Configuração inválida: ${nome} ausente`);
  }
  return valor;
}
