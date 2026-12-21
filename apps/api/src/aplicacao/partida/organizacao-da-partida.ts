import { adicionarCoOrganizador, tirarCoOrganizador } from '../../dominio/partida/organizacao.js';
import type { CoOrganizador, Partida } from '../../dominio/partida/partida.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';
import { acharPartida } from './achar-partida.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
}

/** Quem ajuda a organizar a partida (RN-21 e RN-22). */
export class OrganizacaoDaPartida {
  constructor(private readonly deps: Dependencias) {}

  adicionar(quem: string, codigo: string, pessoaId: string): Promise<PartidaVista> {
    return this.mudar(quem, codigo, async (partida, agora) => {
      const lista = adicionarCoOrganizador(partida, pessoaId, quem, agora);
      const existe = (await this.deps.pessoas.nomesDe([pessoaId])).has(pessoaId);
      return existe ? lista : partida.coOrganizadores;
    });
  }

  tirar(quem: string, codigo: string, pessoaId: string): Promise<PartidaVista> {
    return this.mudar(quem, codigo, async (partida, agora) =>
      tirarCoOrganizador(partida, pessoaId, quem, agora),
    );
  }

  private async mudar(
    quem: string,
    codigo: string,
    regra: (partida: Partida, agora: Date) => Promise<CoOrganizador[]>,
  ): Promise<PartidaVista> {
    const { relogio, transacao, partidas } = this.deps;
    const agora = relogio.agora();
    const partida = await transacao.executar(async () => {
      const travada = await acharPartida(codigo, (valido) => partidas.travar(valido));
      const coOrganizadores = await regra(travada, agora);
      if (coOrganizadores !== travada.coOrganizadores) {
        await partidas.salvarCoOrganizadores(travada.id, coOrganizadores);
      }
      return { ...travada, coOrganizadores };
    });
    const [vista] = await mostrarPartidas([partida], quem, this.deps, agora);
    return vista;
  }
}
