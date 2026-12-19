/** De onde vem a hora. O domínio e a aplicação nunca leem a hora do sistema direto. */
export interface Relogio {
  agora(): Date;
}

export const RELOGIO = Symbol('Relogio');
