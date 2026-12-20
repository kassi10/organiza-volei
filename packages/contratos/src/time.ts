/** O texto vai no corpo, e não no endereço, porque pode ser um telefone. */
export interface BuscaDePessoas {
  /** Parte do nome ou um telefone completo. Vazio traz quem jogou junto por último. */
  busca: string;
}

/** Quem pode virar fixo ou co-organizador. Nunca traz telefone. */
export interface PessoaAchada {
  /** O que identifica a pessoa nas rotas. */
  pessoa: string;
  nome: string;
  /** O começo do último jogo com quem busca, ou null se ainda não jogaram juntos. */
  ultimoJogo: string | null;
  /** O lugar dela nesta partida. */
  lugar: 'confirmado' | 'convidado' | 'pendente' | 'espera' | null;
  admin: boolean;
  /** É quem está buscando. */
  eu: boolean;
}

export interface NovosConvites {
  pessoas: string[];
}

export interface NovoCoOrganizador {
  pessoa: string;
}
