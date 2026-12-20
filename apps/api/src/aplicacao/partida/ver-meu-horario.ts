import { type NoHorario, noHorario } from '../../dominio/participacao/outras.js';
import { type DadosDoHorario, lerHorario } from '../../dominio/partida/criar-partida.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Relogio } from '../portas/relogio.js';

interface Dependencias {
  relogio: Relogio;
  participacoes: Participacoes;
}

/** O que a pessoa já tem no horário da partida que está criando (RN-60). */
export class VerMeuHorario {
  constructor(private readonly deps: Dependencias) {}

  async executar(pessoaId: string, dados: DadosDoHorario): Promise<NoHorario> {
    const { relogio, participacoes } = this.deps;
    const agora = relogio.agora();
    const horario = lerHorario(dados, agora);
    return noHorario(horario, await participacoes.emAberto([pessoaId], agora), agora);
  }
}
