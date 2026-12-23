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

/** Uma linha do sino, com o texto pronto. */
export interface NotificacaoDaApi {
  id: string;
  titulo: string;
  /** 'Vôlei de quadra, qui 24/12 às 20h' */
  jogo: string;
  /** O caminho no site, como '/p/abcde23456'. */
  rota: string;
  criadaEm: string;
  nova: boolean;
}

export interface NotificacoesNovas {
  quantas: number;
}

/** Marca como lidas as criadas até este instante. */
export interface NotificacoesLidas {
  ate: string;
}
