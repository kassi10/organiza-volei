import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import type {
  MeuHorario,
  MinhasPartidas as MinhasPartidasDaApi,
  PartidaCriada,
  PartidaDaApi,
  ResumoDaPartida,
} from '@voleka/contratos';
import { CriarPartida } from '../../../aplicacao/partida/criar-partida.js';
import { ListarJogos } from '../../../aplicacao/partida/listar-jogos.js';
import { MinhasPartidas } from '../../../aplicacao/partida/minhas-partidas.js';
import { VerMeuHorario } from '../../../aplicacao/partida/ver-meu-horario.js';
import { VerPartida } from '../../../aplicacao/partida/ver-partida.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerTextos } from './ler-corpo.js';
import { lerFiltro } from './ler-filtro.js';
import { lerNovaPartida } from './ler-nova-partida.js';
import { paraMeuHorario, paraPartidaDaApi, paraResumoDaApi } from './para-partida-da-api.js';
import { QuemEstaLogado, QuemEstaVendo } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';
import { SessaoOpcionalGuard } from './sessao-opcional.guard.js';

@Controller()
export class PartidasController {
  constructor(
    private readonly criarPartida: CriarPartida,
    private readonly listarJogos: ListarJogos,
    private readonly verPartida: VerPartida,
    private readonly minhasPartidas: MinhasPartidas,
    private readonly verMeuHorario: VerMeuHorario,
  ) {}

  @Post('partidas')
  @UseGuards(SessaoGuard)
  async criar(@QuemEstaLogado() pessoa: Pessoa, @Body() corpo: unknown): Promise<PartidaCriada> {
    const { chave, ...dados } = lerNovaPartida(corpo);
    const criada = await this.criarPartida.executar(pessoa.id, dados, chave);
    return { ...paraPartidaDaApi(criada), comOutrosDados: criada.comOutrosDados };
  }

  /** Não olha quem pede: a lista é a mesma para todos. */
  @Get('partidas')
  async listar(@Query() consulta: Record<string, unknown>): Promise<ResumoDaPartida[]> {
    const jogos = await this.listarJogos.executar(lerFiltro(consulta));
    return jogos.map(paraResumoDaApi);
  }

  @Get('partidas/:codigo')
  @UseGuards(SessaoOpcionalGuard)
  async ver(
    @QuemEstaVendo() pessoa: Pessoa | null,
    @Param('codigo') codigo: string,
  ): Promise<PartidaDaApi> {
    return paraPartidaDaApi(await this.verPartida.executar(codigo, pessoa?.id ?? null));
  }

  /** Para a tela de criar: ?data=2026-12-24&hora=20:00&duracaoMin=120. */
  @Get('meu-horario')
  @UseGuards(SessaoGuard)
  async meuHorario(
    @QuemEstaLogado() pessoa: Pessoa,
    @Query() consulta: Record<string, unknown>,
  ): Promise<MeuHorario> {
    const { data, hora, duracaoMin } = lerTextos(consulta, 'data', 'hora', 'duracaoMin');
    const horario = { data, hora, duracaoMin: Number(duracaoMin) };
    return paraMeuHorario(await this.verMeuHorario.executar(pessoa.id, horario));
  }

  @Get('minhas-partidas')
  @UseGuards(SessaoGuard)
  async minhas(@QuemEstaLogado() pessoa: Pessoa): Promise<MinhasPartidasDaApi> {
    const { proximas, anteriores } = await this.minhasPartidas.executar(pessoa.id);
    return {
      proximas: proximas.map(paraPartidaDaApi),
      anteriores: anteriores.map(paraPartidaDaApi),
    };
  }
}
