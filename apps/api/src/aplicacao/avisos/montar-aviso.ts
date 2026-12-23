import { intervaloDo, SEM_FILTRO } from '../../dominio/partida/filtro-de-jogos.js';
import { conviteVale, ehOferta, limiteDoConvite } from '../../dominio/participacao/convidar.js';
import { noHorario } from '../../dominio/participacao/outras.js';
import type { SituacaoDaParticipacao } from '../../dominio/participacao/participacao.js';
import { ehAdmin, type Partida, vagasRestantes } from '../../dominio/partida/partida.js';
import { situacaoDa } from '../../dominio/partida/situacao.js';
import { noRelogioDeChapeco } from '../../dominio/tempo/instante-em-chapeco.js';
import { quemEspera } from '../participacao/quem-espera.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Aviso, ComoSaiu, TipoDeAviso } from './avisos.js';
import {
  contar,
  diaEHora,
  horaDoJogo,
  jogoDoDia,
  MOTIVO,
  nomeDaModalidade,
} from './textos-da-partida.js';

const SUGESTOES = 3;
const JOGOS_OLHADOS = 100;

/** O título não diz quem é, porque aparece na tela bloqueada. O nome vai no texto do e-mail. */
const SAIDA: Record<ComoSaiu, { titulo: string; frase: (nome: string) => string }> = {
  desistiu: { titulo: 'Um jogador desistiu', frase: (nome) => `${nome} desistiu.` },
  removido: {
    titulo: 'Um jogador foi removido',
    frase: (nome) => `${nome} não está mais na partida.`,
  },
  recusou: { titulo: 'Um convite foi recusado', frase: (nome) => `${nome} não vai.` },
  venceu: { titulo: 'Um convite venceu', frase: (nome) => `${nome} não respondeu a tempo.` },
};

interface Link {
  texto: string;
  /** O caminho no site, como '/jogos'. */
  rota: string;
}

/** O aviso pronto, igual para o e-mail e para a notificação. */
export interface ConteudoDoAviso {
  /** Inteiro, para o assunto do e-mail. */
  assunto: string;
  /** Curto, para caber na notificação, onde o jogo vai na linha de baixo. */
  titulo: string;
  jogo: string;
  paragrafos: string[];
  /** Outros jogos para quem foi recusado (RN-69). */
  jogos: Link[];
  botao: Link;
  /** Quando o jogo começa, ou o convite vence, o aviso deixa de servir. */
  valeAte: Date;
}

interface Dependencias {
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
}

/**
 * Monta o aviso com o estado da hora do envio. Devolve null quando ele não vale mais: a pessoa
 * saiu, o pedido já foi respondido ou o jogo começou. O título e o jogo nunca dizem o nome de outra
 * pessoa, porque a notificação aparece na tela bloqueada do celular. Os parágrafos só vão no e-mail.
 */
export class MontarAviso {
  constructor(private readonly deps: Dependencias) {}

  async executar(pessoaId: string, aviso: Aviso, agora: Date): Promise<ConteudoDoAviso | null> {
    const { tipo, codigo, saiuDe = [] } = aviso;
    const { partidas, participacoes } = this.deps;
    const partida = await partidas.porCodigo(codigo);
    if (!partida || agora >= partida.inicio) {
      return null;
    }
    if (tipo === 'pedidos') {
      return ehAdmin(partida, pessoaId) ? this.dosPedidos(partida, agora) : null;
    }

    const jogo = jogoEHora(partida);
    const montar = (titulo: string, resto: Partial<ConteudoDoAviso>): ConteudoDoAviso => ({
      assunto: `${titulo}: ${jogo}`,
      titulo,
      jogo,
      paragrafos: [],
      jogos: [],
      botao: { texto: 'Ver a partida', rota: `/p/${codigo}` },
      valeAte: partida.inicio,
      ...resto,
    });
    if (tipo === 'vaga-aberta') {
      return ehAdmin(partida, pessoaId)
        ? montar(SAIDA[aviso.como!].titulo, { paragrafos: await this.daSaida(partida, aviso) })
        : null;
    }
    if (tipo === 'nova-organizacao') {
      return partida.organizadorId === pessoaId
        ? montar('Agora você organiza este jogo', {
            paragrafos: [
              'Quem organizava desistiu, e a organização passou para você.',
              ...(await this.daSaida(partida, { ...aviso, assumiu: undefined })),
            ],
          })
        : null;
    }

    const minha = await participacoes.da(partida.id, pessoaId);
    if (minha?.situacao !== esperadaPara(tipo)) {
      return null;
    }
    switch (tipo) {
      case 'confirmado':
        return montar('Sua vaga está confirmada', {
          paragrafos: [
            localDa(partida),
            ...(partida.orientacoes ? ['As orientações do jogo estão na página da partida.'] : []),
            ...(saiuDe.length > 0
              ? [`Por ser no mesmo horário, você saiu de: ${await this.quais(saiuDe)}.`]
              : []),
          ],
        });
      case 'saiu-das-outras': {
        const titulo = `Você saiu de ${contar(saiuDe.length, 'partida', 'partidas')}`;
        const outras = await this.quais(saiuDe);
        return montar(titulo, {
          assunto: `${titulo}: ${outras}`,
          jogo: outras,
          paragrafos: [`Você está confirmado em ${jogo}, no mesmo horário.`],
        });
      }
      case 'espera':
        return montar('Você está na lista de espera', {
          paragrafos: [
            'Seu pedido foi aprovado, mas a partida está lotada. Seu lugar na fila está na página da partida.',
          ],
        });
      case 'partida-confirmada':
        return situacaoDa(partida, agora) === 'confirmada'
          ? montar('Jogo confirmado', {
              paragrafos: [
                `Já são ${contar(partida.confirmados.length, 'confirmado', 'confirmados')}, e o mínimo foi atingido.`,
                localDa(partida),
              ],
            })
          : null;
      case 'convidado': {
        if (!conviteVale(partida, minha, agora)) {
          return null; // O prazo passou, e o relógio ainda não tirou o convite.
        }
        const limite = limiteDoConvite(partida, minha.convidadoEm!);
        const titulo = ehOferta(minha)
          ? 'Abriu uma vaga para você'
          : 'Você recebeu um convite para jogar';
        return montar(titulo, {
          paragrafos: [
            localDa(partida),
            `Sua vaga está guardada até ${diaEHora(limite)}. Abra a partida e diga se você vai.`,
          ],
          botao: { texto: 'Responder ao convite', rota: `/p/${codigo}` },
          valeAte: limite,
        });
      }
      case 'oferta-cancelada':
        return montar('A oferta da vaga foi cancelada', {
          paragrafos: ['Você continua na lista de espera, no mesmo lugar.'],
        });
      case 'removido':
        return montar('Você não está mais na partida', {
          jogos: await this.outrosJogos(pessoaId, partida, agora),
          botao: { texto: 'Ver jogos', rota: '/jogos' },
        });
      case 'convite-cancelado':
        return montar('Seu convite foi cancelado', {
          paragrafos: ['Se quiser jogar, você ainda pode pedir para participar.'],
        });
      case 'recusado':
        return montar('Seu pedido não foi aceito', {
          paragrafos: minha.motivo ? [`Motivo: ${MOTIVO[minha.motivo]}.`] : [],
          jogos: await this.outrosJogos(pessoaId, partida, agora),
          botao: { texto: 'Ver jogos', rota: '/jogos' },
        });
    }
  }

  /** Quem saiu, quem assumiu a organização e o que fazer com a vaga (RN-75 e RN-80). */
  private async daSaida(partida: Partida, { quem, como, assumiu }: Aviso): Promise<string[]> {
    const { participacoes, pessoas } = this.deps;
    const [proximo] = await participacoes.nasPartidas([partida.id], ['espera']);
    const ids = [quem!, assumiu, proximo?.pessoaId].flatMap((id) => id ?? []);
    const nomes = await pessoas.nomesDe([...new Set(ids)]);
    const nomeDe = (id: string) => nomes.get(id) ?? 'Alguém';
    return [
      SAIDA[como!].frase(nomeDe(quem!)),
      ...(assumiu ? [`${nomeDe(assumiu)} assumiu a organização.`] : []),
      ...(vagasRestantes(partida) === 0
        ? []
        : proximo
          ? [
              `O próximo nome da lista de espera é ${nomeDe(proximo.pessoaId)}. Ofereça a vaga na página da partida.`,
            ]
          : ['A vaga está aberta. Compartilhe o link de novo no grupo.']),
    ];
  }

  /** 'Vôlei de areia, qui 24/12 às 19h; Futevôlei, qui 24/12 às 20h' */
  private async quais(codigos: readonly string[]): Promise<string> {
    const achadas = await Promise.all(
      codigos.map((codigo) => this.deps.partidas.porCodigo(codigo)),
    );
    return achadas.flatMap((partida) => (partida ? [jogoEHora(partida)] : [])).join('; ');
  }

  private async dosPedidos(partida: Partida, agora: Date): Promise<ConteudoDoAviso | null> {
    const quantos = (await quemEspera(this.deps.participacoes, partida, agora)).length;
    if (quantos === 0) {
      return null;
    }
    const titulo = `${contar(quantos, 'pedido', 'pedidos')} esperando resposta`;
    const jogo = jogoDoDia(partida);
    return {
      assunto: `${titulo} em ${jogo}`,
      titulo,
      jogo,
      paragrafos: ['Quem pediu está esperando para saber se vai jogar.'],
      jogos: [],
      botao: { texto: 'Ver os pedidos', rota: `/p/${partida.codigo}/pedidos` },
      valeAte: partida.inicio,
    };
  }

  /**
   * Públicos, com vaga, no mesmo dia, em que a pessoa ainda não está nem foi recusada, e fora do
   * horário em que ela já joga (RN-69 e RN-35).
   */
  private async outrosJogos(pessoaId: string, partida: Partida, agora: Date): Promise<Link[]> {
    const { partidas, participacoes } = this.deps;
    const quando = intervaloDo({ data: noRelogioDeChapeco(partida.inicio).data }, agora);
    const doDia = await partidas.jogos({ ...SEM_FILTRO, quando }, agora, JOGOS_OLHADOS);
    const minhas = await participacoes.daPessoa(
      pessoaId,
      doDia.map(({ id }) => id),
    );
    const lugares = await participacoes.emAberto([pessoaId], agora);
    return doDia
      .filter(
        (jogo) =>
          vagasRestantes(jogo) > 0 &&
          !ehAdmin(jogo, pessoaId) &&
          !minhas.has(jogo.id) &&
          noHorario(jogo, lugares, agora).joga === null,
      )
      .slice(0, SUGESTOES)
      .map((jogo) => ({
        texto: [
          nomeDaModalidade(jogo),
          horaDoJogo(jogo),
          contar(vagasRestantes(jogo), 'vaga', 'vagas'),
        ].join(', '),
        rota: `/p/${jogo.codigo}`,
      }));
  }
}

/** A situação que a pessoa precisa ter para o aviso ainda valer. */
function esperadaPara(
  tipo: Exclude<TipoDeAviso, 'pedidos' | 'vaga-aberta' | 'nova-organizacao'>,
): SituacaoDaParticipacao {
  switch (tipo) {
    case 'partida-confirmada':
    case 'saiu-das-outras':
      return 'confirmado';
    case 'oferta-cancelada':
      return 'espera';
    default:
      return tipo;
  }
}

/** 'Vôlei de quadra, qui 24/12 às 20h' */
function jogoEHora(partida: Partida): string {
  return `${jogoDoDia(partida)} ${horaDoJogo(partida)}`;
}

function localDa({ local }: Partida): string {
  if (!local) {
    return 'Local a definir.';
  }
  return `Local: ${[local.quadra, local.endereco].filter(Boolean).join(', ')}.`;
}
