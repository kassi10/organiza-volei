import { adminsDa, type Partida } from '../../dominio/partida/partida.js';
import type { Agenda } from '../portas/agenda.js';
import type { Inscricoes } from '../portas/inscricoes.js';
import type { Sino } from '../portas/sino.js';
import type { ComoSaiu, TipoDeAviso } from './tipos-de-aviso.js';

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
  /** O convite oferece uma vaga a quem esperava. Só o sino usa: os outros conferem na hora. */
  oferta?: boolean;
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
  sino: Sino;
  /** false quando o servidor não tem as chaves das notificações. */
  comNotificacao: boolean;
}

/**
 * A caixa de saída dos avisos (documento 14, seção 5.6). Chamada dentro da transação que fez a
 * mudança, grava as tarefas de cada pessoa, uma para o e-mail e uma para cada aparelho, e o relógio
 * envia (D-99). A tarefa só diz quem, qual partida e o tipo: o texto é montado na hora do envio.
 * O sino recebe na hora (RN-133).
 */
export class Avisos {
  constructor(private readonly deps: Dependencias) {}

  async avisar(
    pessoaIds: readonly string[],
    { tipo, codigo, saiuDe, quem, como, assumiu, oferta }: Aviso,
    agora: Date,
  ): Promise<void> {
    const { agenda, inscricoes, sino, comNotificacao } = this.deps;
    // Os pedidos já entraram no sino, um a um.
    if (tipo !== 'pedidos') {
      const dados = {
        ...(saiuDe?.length && { saiuDeQuantas: saiuDe.length }),
        ...(como && { como }),
        ...(oferta && { oferta }),
      };
      await sino.guardar(
        pessoaIds.map((pessoaId) => ({ pessoaId, tipo, codigo, quem: quem ?? null, dados })),
        agora,
      );
    }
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

  /** Conta aos admins, só no sino, que alguém pediu ou aceitou o convite (RN-133). */
  async contarNoSino(
    tipo: 'pediu' | 'aceitou',
    partida: Partida,
    quem: string,
    agora: Date,
  ): Promise<void> {
    const { codigo } = partida;
    const admins = adminsDa(partida).filter((id) => id !== quem);
    await this.deps.sino.guardar(
      admins.map((pessoaId) => ({ pessoaId, tipo, codigo, quem, dados: {} })),
      agora,
    );
  }

  /** O convite cancelado some do sino, e a pessoa não recebe nada (RN-83). */
  async esquecerConvite(pessoaId: string, codigo: string): Promise<void> {
    await this.deps.sino.apagarConvite(pessoaId, codigo);
  }
}
