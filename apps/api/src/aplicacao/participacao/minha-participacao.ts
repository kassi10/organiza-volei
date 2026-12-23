import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { confirmarPresenca, recusarConvite } from '../../dominio/participacao/convidar.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { type DadosDoPedido, mudarPosicao, pedir, sair } from '../../dominio/participacao/pedir.js';
import { desistir, quemAssume } from '../../dominio/participacao/sair-da-vaga.js';
import { lerTexto } from '../../dominio/partida/textos.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Posicao } from '../../dominio/partida/posicao.js';
import { avisarSeFechou } from '../avisos/avisar-se-fechou.js';
import { avisarVagaAberta } from '../avisos/avisar-vaga-aberta.js';
import type { Avisos } from '../avisos/avisos.js';
import type { AvisosDosPedidos } from '../avisos/avisos-dos-pedidos.js';
import { acharPartida } from '../partida/achar-partida.js';
import { mostrarPartidas, type PartidaVista } from '../partida/partida-vista.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';
import { exigirHorarioLivre, outrasNoHorario, tirarDasOutras } from './tirar-das-outras.js';

// RN-122
const LIMITE = 20;
const LIMITE_POR_PARTIDA = 3;
const LETRAS_DA_JUSTIFICATIVA = 200; // RN-79
const JANELA_MS = 24 * 60 * 60_000;

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  avisos: Avisos;
  avisosDosPedidos: AvisosDosPedidos;
}

/** O que a pessoa faz com o próprio lugar numa partida. */
export class MinhaParticipacao {
  constructor(private readonly deps: Dependencias) {}

  pedir(pessoaId: string, codigo: string, dados: DadosDoPedido): Promise<PartidaVista> {
    return this.mudar(pessoaId, codigo, async (partida, atual, agora) => {
      const pedido = pedir(partida, atual, pessoaId, dados, agora);
      if (pedido !== atual) {
        await this.contarPedido(pessoaId, partida.id, agora);
        await this.deps.avisosDosPedidos.aoPedir(partida, agora);
        await this.deps.avisos.contarNoSino('pediu', partida, pessoaId, agora);
      }
      return pedido;
    });
  }

  /** Cancela o pedido ou sai da lista de espera. */
  sair(pessoaId: string, codigo: string): Promise<PartidaVista> {
    return this.mudar(pessoaId, codigo, (partida, atual, agora) => sair(partida, atual, agora));
  }

  /** O fixo responde ao convite (RN-26). */
  confirmar(pessoaId: string, codigo: string, posicoes: readonly Posicao[]): Promise<PartidaVista> {
    return this.mudar(pessoaId, codigo, async (partida, atual, agora) => {
      const nova = confirmarPresenca(partida, atual, posicoes, agora);
      if (atual?.situacao === 'convidado') {
        await this.deps.avisos.contarNoSino('aceitou', partida, pessoaId, agora);
      }
      return nova;
    });
  }

  recusarConvite(pessoaId: string, codigo: string): Promise<PartidaVista> {
    return this.mudar(pessoaId, codigo, async (partida, atual, agora) => {
      const nova = recusarConvite(partida, atual, agora);
      if (nova !== atual) {
        const saida = { quem: pessoaId, como: 'recusou' } as const;
        await avisarVagaAberta(this.deps.avisos, partida, saida, pessoaId, agora);
      }
      return nova;
    });
  }

  /** Deixa a vaga. A justificativa só é guardada depois do prazo (RN-47 e RN-79). */
  desistir(pessoaId: string, codigo: string, justificativa: string): Promise<PartidaVista> {
    const { avisos, participacoes } = this.deps;
    return this.mudar(pessoaId, codigo, async (partida, atual, agora) => {
      const nova = desistir(partida, atual, agora);
      if (nova === atual) {
        return nova;
      }
      const explicacao = lerTexto(justificativa, LETRAS_DA_JUSTIFICATIVA);
      const assumiu = await this.passarOrganizacao(partida, pessoaId);
      if (nova.situacao === 'desistiu-tarde') {
        await participacoes.registrarDesistenciaTardia({
          pessoaId,
          partidaId: partida.id,
          desistiuEm: agora,
          justificativa: explicacao,
        });
      }
      const saida = { quem: pessoaId, como: 'desistiu', assumiu } as const;
      await avisarVagaAberta(avisos, partida, saida, pessoaId, agora);
      return nova;
    });
  }

  /** A partida nunca fica sem organizador (RN-81). undefined se quem sai não é o organizador. */
  private async passarOrganizacao(partida: Partida, quemSai: string): Promise<string | undefined> {
    if (partida.organizadorId !== quemSai) {
      return undefined;
    }
    const { partidas, participacoes } = this.deps;
    const confirmadas = await participacoes.nasPartidas([partida.id], ['confirmado']);
    const assumiu = quemAssume(partida, confirmadas);
    if (!assumiu) {
      throw new ErroDeRegra('NINGUEM_PARA_ASSUMIR');
    }
    await partidas.passarOrganizacao(partida.id, assumiu);
    return assumiu;
  }

  mudarPosicao(
    pessoaId: string,
    codigo: string,
    posicoes: readonly Posicao[],
  ): Promise<PartidaVista> {
    return this.mudar(pessoaId, codigo, (partida, atual, agora) =>
      mudarPosicao(partida, atual, posicoes, agora),
    );
  }

  private async mudar(
    pessoaId: string,
    codigo: string,
    regra: (
      partida: Partida,
      atual: Participacao | null,
      agora: Date,
    ) => Participacao | Promise<Participacao>,
  ): Promise<PartidaVista> {
    const { relogio, transacao, partidas, participacoes, pessoas, avisos } = this.deps;
    const agora = relogio.agora();

    const partida = await transacao.executar(async () => {
      // Sempre nesta ordem, primeiro a pessoa e depois a partida (documento 14, seção 5.8).
      await pessoas.travar([pessoaId]);
      const travada = await acharPartida(codigo, (valido) => partidas.travar(valido));
      const atual = await participacoes.da(travada.id, pessoaId);
      const nova = await regra(travada, atual, agora);
      if (nova === atual) {
        return travada;
      }
      const saiuDe = await this.acertarOHorario(travada, atual, nova, agora);
      await participacoes.salvar([nova]);
      if (saiuDe.length > 0) {
        const aviso = { tipo: 'saiu-das-outras', codigo: travada.codigo, saiuDe } as const;
        await avisos.avisar([pessoaId], aviso, agora);
      }
      const depois = await acharPartida(codigo, (valido) => partidas.porCodigo(valido));
      await avisarSeFechou(avisos, travada, depois, pessoaId, agora);
      return depois;
    });

    const [vista] = await mostrarPartidas([partida], pessoaId, this.deps, agora);
    return vista;
  }

  /** Quem pede ou confirma precisa do horário livre, e quem confirma sai das outras (RN-35 e RN-37). */
  private async acertarOHorario(
    partida: Partida,
    atual: Participacao | null,
    { situacao, pessoaId }: Participacao,
    agora: Date,
  ): Promise<string[]> {
    const entrou = situacao !== atual?.situacao;
    if (!entrou || (situacao !== 'pendente' && situacao !== 'confirmado')) {
      return [];
    }
    const { participacoes } = this.deps;
    const horario = (await outrasNoHorario(participacoes, partida, [pessoaId], agora)).get(
      pessoaId,
    )!;
    exigirHorarioLivre(horario);
    return situacao === 'confirmado' ? tirarDasOutras(participacoes, horario) : [];
  }

  /** Cada pedido pode mandar um e-mail a quem organiza, por isso os cancelados também contam. */
  private async contarPedido(pessoaId: string, partidaId: string, agora: Date): Promise<void> {
    const { participacoes } = this.deps;
    const feitos = await participacoes.pedidosFeitos(
      pessoaId,
      new Date(agora.getTime() - JANELA_MS),
    );
    const nesta = feitos.filter((id) => id === partidaId);
    if (feitos.length >= LIMITE || nesta.length >= LIMITE_POR_PARTIDA) {
      throw new ErroDeRegra('MUITOS_PEDIDOS');
    }
    await participacoes.registrarPedido(pessoaId, partidaId, agora);
  }
}
