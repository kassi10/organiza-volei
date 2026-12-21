/** Quantos avisos já saíram por e-mail, para sobrar cota para o código de login (D-100). */
export interface EmailsDeAviso {
  quantosDesde(desde: Date): Promise<number>;
  registrar(agora: Date): Promise<void>;
}

export const EMAILS_DE_AVISO = Symbol('EmailsDeAviso');
