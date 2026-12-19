import type { Agenda } from '../portas/agenda.js';

export type TipoDeAviso = 'pedidos' | 'confirmado' | 'espera' | 'recusado' | 'partida-confirmada';

export interface Aviso {
  tipo: TipoDeAviso;
  /** O código da partida. */
  codigo: string;
}

export const ENVIAR_EMAIL_DE_AVISO = 'enviar-email-de-aviso';

/**
 * A caixa de saída dos avisos (documento 14, seção 5.6). Chamada dentro da transação que fez a
 * mudança, grava uma tarefa para cada pessoa, e o relógio envia (D-99). A tarefa só diz quem, qual
 * partida e o tipo: o texto é montado na hora do envio.
 */
export class Avisos {
  constructor(private readonly agenda: Agenda) {}

  async avisar(pessoaIds: readonly string[], { tipo, codigo }: Aviso, agora: Date): Promise<void> {
    for (const pessoaId of pessoaIds) {
      await this.agenda.agendar({
        tipo: ENVIAR_EMAIL_DE_AVISO,
        venceEm: agora,
        dados: { pessoaId, codigo, aviso: tipo },
      });
    }
  }
}
