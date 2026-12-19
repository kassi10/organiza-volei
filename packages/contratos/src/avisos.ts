export interface ChaveDosAvisos {
  /** A chave pública do servidor, para o navegador inscrever o aparelho. null é sem notificação. */
  chave: string | null;
}

/** O que o navegador dá quando a pessoa permite notificações. */
export interface InscricaoDeAviso {
  endereco: string;
  p256dh: string;
  auth: string;
}
