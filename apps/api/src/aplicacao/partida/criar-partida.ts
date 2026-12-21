import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import {
  criarPartida,
  type DadosDaPartida,
  nasceuDe,
} from '../../dominio/partida/criar-partida.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Transacao } from '../portas/transacao.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

// RN-121
const LIMITE = 20;
const JANELA_MS = 24 * 60 * 60_000;

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  segredos: Segredos;
}

export interface PartidaCriada extends PartidaVista {
  /** O primeiro envio já tinha criado a partida, e o que a pessoa mudou depois não entrou. */
  comOutrosDados: boolean;
}

export class CriarPartida {
  constructor(private readonly deps: Dependencias) {}

  /** Com a mesma chave, devolve a partida já criada: a resposta anterior se perdeu no caminho. */
  async executar(
    organizadorId: string,
    dados: DadosDaPartida,
    chave: string,
  ): Promise<PartidaCriada> {
    const { relogio, transacao, partidas, pessoas } = this.deps;
    const agora = relogio.agora();

    const { partida, comOutrosDados } = await transacao.executar(async () => {
      // Sem a trava, dois envios ao mesmo tempo furariam o limite ou repetiriam a partida.
      await pessoas.travar(organizadorId);
      const jaCriada = await partidas.porChave(organizadorId, chave);
      return jaCriada
        ? { partida: jaCriada, comOutrosDados: !nasceuDe(dados, jaCriada) }
        : {
            partida: await this.criar(organizadorId, dados, chave, agora),
            comOutrosDados: false,
          };
    });

    const [vista] = await mostrarPartidas([partida], organizadorId, this.deps, agora);
    return { ...vista, comOutrosDados };
  }

  private async criar(
    organizadorId: string,
    dados: DadosDaPartida,
    chave: string,
    agora: Date,
  ): Promise<Partida> {
    const { partidas, segredos } = this.deps;
    const quem = { id: segredos.novoId(), codigo: segredos.codigoDoLink(), organizadorId };
    const partida = criarPartida(dados, quem, agora);
    if ((await partidas.quantasCriou(organizadorId, new Date(+agora - JANELA_MS))) >= LIMITE) {
      throw new ErroDeRegra('MUITAS_PARTIDAS');
    }
    await partidas.criar(partida, chave);
    return partida;
  }
}
