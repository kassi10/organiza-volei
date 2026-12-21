import { FORMATO_DO_EMAIL } from './dominio/pessoa/email.js';

/** Em produção, o Brevo. No computador de quem desenvolve, o Mailpit. */
export type ConfiguracaoDeEmail =
  { servico: 'brevo'; chave: string; remetente: string } | { servico: 'mailpit'; endereco: string };

export interface Configuracao {
  urlDoBanco: string;
  segredoDoRelogio: string;
  urlDoMonitor: string | null;
  porta: number;
  origemDoSite: string;
  segredoDoLogin: string;
  emailsRoot: string[];
  /** O mesmo Client ID do site. Não é segredo. */
  clienteDoGoogle: string;
  email: ConfiguracaoDeEmail;
}

export const CONFIGURACAO = Symbol('Configuracao');

const TAMANHO_MINIMO_DO_SEGREDO = 32;

/** Lê e confere as variáveis de ambiente. Lança erro se algo obrigatório faltar. */
export function carregarConfiguracao(env: NodeJS.ProcessEnv): Configuracao {
  return {
    urlDoBanco: obrigatoria(env, 'DATABASE_URL'),
    segredoDoRelogio: segredo(env, 'RELOGIO_SEGREDO'),
    urlDoMonitor: env.HEALTHCHECKS_URL || null,
    porta: Number(env.PORT || 3000),
    origemDoSite: obrigatoria(env, 'ORIGEM_DO_SITE'),
    segredoDoLogin: segredo(env, 'LOGIN_SEGREDO'),
    emailsRoot: listaDeEmails(env.EMAILS_ROOT ?? ''),
    clienteDoGoogle: obrigatoria(env, 'GOOGLE_CLIENT_ID'),
    email: servicoDeEmail(env),
  };
}

function servicoDeEmail(env: NodeJS.ProcessEnv): ConfiguracaoDeEmail {
  if (!env.BREVO_CHAVE && env.MAILPIT_URL) {
    return { servico: 'mailpit', endereco: env.MAILPIT_URL };
  }
  return {
    servico: 'brevo',
    chave: obrigatoria(env, 'BREVO_CHAVE'),
    remetente: remetente(env),
  };
}

/** Sem esta conferência, um espaço no fim só aparece quando o Brevo recusa o código de alguém. */
function remetente(env: NodeJS.ProcessEnv): string {
  const valor = obrigatoria(env, 'EMAIL_REMETENTE');
  if (!FORMATO_DO_EMAIL.test(valor)) {
    throw new Error(
      'Configuração inválida: EMAIL_REMETENTE precisa ser só o e-mail, sem espaço, aspas ou nome',
    );
  }
  return valor;
}

function listaDeEmails(texto: string): string[] {
  return texto
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== '');
}

function segredo(env: NodeJS.ProcessEnv, nome: string): string {
  const valor = obrigatoria(env, nome);
  if (valor.length < TAMANHO_MINIMO_DO_SEGREDO) {
    throw new Error(
      `Configuração inválida: ${nome} precisa ter pelo menos ${TAMANHO_MINIMO_DO_SEGREDO} caracteres`,
    );
  }
  return valor;
}

function obrigatoria(env: NodeJS.ProcessEnv, nome: string): string {
  const valor = env[nome];
  if (!valor) {
    throw new Error(`Configuração inválida: ${nome} ausente`);
  }
  return valor;
}
