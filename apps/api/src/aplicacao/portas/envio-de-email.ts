export interface Email {
  para: string;
  assunto: string;
  texto: string;
  html: string;
}

/** Os erros do envio nunca levam o endereço nem o conteúdo, porque vão para os registros. */
export interface EnvioDeEmail {
  enviar(email: Email): Promise<void>;
}

export const ENVIO_DE_EMAIL = Symbol('EnvioDeEmail');
