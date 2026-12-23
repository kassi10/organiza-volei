import type { Agenda } from '../portas/agenda.js';
import type { Inscricoes } from '../portas/inscricoes.js';

export type TipoDeAviso =
  | 'pedidos'
  | 'confirmado'
  | 'espera'
  | 'recusado'
  | 'partida-confirmada'
  | 'convidado'
  | 'convite-cancelado'
  | 'saiu-das-outras'
  | 'oferta-cancelada'
  | 'removido'
  | 'vaga-aberta'
  | 'nova-organizacao';

/** Como alguém deixou a vaga. */
export type ComoSaiu = 'desistiu' | 'removido' | 'recusou' | 'venceu';

export interface Aviso {
  tipo: TipoDeAviso;
  /** O código da partida. */
  codigo: string;
  /** Os códigos de onde a pessoa saiu ao ser confirmada nesta (RN-37). */
  saiuDe?: string[];
  /** Quem deixou a vaga, e como. */
  quem?: string;
  como?: ComoSaiu;
  /** Quem ficou com a organização (RN-81). */
  assumiu?: string;
}

/** O aviso que está numa tarefa de envio. */
export function lerAviso({
  aviso,
  codigo,
  saiuDe,
  quem,
  como,
  assumiu,
}: Record<string, unknown>): Aviso {
  return {
    tipo: aviso as TipoDeAviso,
    codigo: String(codigo),
    ...(Array.isArray(saiuDe) && { saiuDe: saiuDe.map(String) }),
    ...(quem !== undefined && { quem: quem as string }),
    ...(como !== undefined && { como: como as ComoSaiu }),
    ...(assumiu !== undefined && { assumiu: assumiu as string }),
  };
}

export const ENVIAR_EMAIL_DE_AVISO = 'enviar-email-de-aviso';
export const ENVIAR_NOTIFICACAO_DE_AVISO = 'enviar-notificacao-de-aviso';

interface Dependencias {
  agenda: Agenda;
  inscricoes: Inscricoes;
  /** false quando o servidor não tem as chaves das notificações. */
  comNotificacao: boolean;
}

/**
 * A caixa de saída dos avisos (documento 14, seção 5.6). Chamada dentro da transação que fez a
 * mudança, grava as tarefas de cada pessoa, uma para o e-mail e uma para cada aparelho, e o relógio
 * envia (D-99). A tarefa só diz quem, qual partida e o tipo: o texto é montado na hora do envio.
 */
export class Avisos {
  constructor(private readonly deps: Dependencias) {}

  async avisar(
    pessoaIds: readonly string[],
    { tipo, codigo, saiuDe, quem, como, assumiu }: Aviso,
    agora: Date,
  ): Promise<void> {
    const { agenda, inscricoes, comNotificacao } = this.deps;
    for (const pessoaId of pessoaIds) {
      const dados = {
        pessoaId,
        codigo,
        aviso: tipo,
        ...(saiuDe?.length && { saiuDe }),
        ...(quem && { quem }),
        ...(como && { como }),
        ...(assumiu && { assumiu }),
      };
      await agenda.agendar({ tipo: ENVIAR_EMAIL_DE_AVISO, venceEm: agora, dados });
      for (const inscricaoId of comNotificacao ? await inscricoes.idsDaPessoa(pessoaId) : []) {
        await agenda.agendar({
          tipo: ENVIAR_NOTIFICACAO_DE_AVISO,
          venceEm: agora,
          dados: { ...dados, inscricaoId },
        });
      }
    }
  }
}
