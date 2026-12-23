import { Body, Controller, Delete, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import type { PartidaDaApi, PessoaAchada } from '@voleka/contratos';
import { BuscarPessoas } from '../../../aplicacao/participacao/buscar-pessoas.js';
import { ConvitesDaPartida } from '../../../aplicacao/participacao/convites-da-partida.js';
import { OrganizacaoDaPartida } from '../../../aplicacao/partida/organizacao-da-partida.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerObjeto, lerTextos, lerUuid } from './ler-corpo.js';
import { lerPessoas } from './ler-pessoas.js';
import { paraPartidaDaApi } from './para-partida-da-api.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

/** Quem está na partida e quem ajuda a organizar. Só para quem organiza. */
@Controller('partidas/:codigo')
@UseGuards(SessaoGuard)
export class TimeController {
  constructor(
    private readonly buscarPessoas: BuscarPessoas,
    private readonly convites: ConvitesDaPartida,
    private readonly organizacao: OrganizacaoDaPartida,
  ) {}

  @Post('pessoas')
  @HttpCode(200)
  async buscar(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PessoaAchada[]> {
    const { busca } = lerTextos(corpo, 'busca');
    const achadas = await this.buscarPessoas.executar(id, codigo, busca);
    return achadas.map(({ pessoaId, nome, ultimoJogo, lugar, admin, eu }) => ({
      pessoa: pessoaId,
      nome,
      ultimoJogo: ultimoJogo?.toISOString() ?? null,
      lugar,
      admin,
      eu,
    }));
  }

  @Post('convites')
  @HttpCode(200)
  async convidar(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    return paraPartidaDaApi(await this.convites.convidar(id, codigo, lerPessoas(corpo)));
  }

  @Delete('convites/:pessoa')
  async cancelarConvite(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Param('pessoa') pessoa: string,
  ): Promise<PartidaDaApi> {
    const quem = lerUuid({ pessoa }, 'pessoa');
    return paraPartidaDaApi(await this.convites.cancelar(id, codigo, quem));
  }

  @Post('oferta')
  @HttpCode(200)
  async oferecerVaga(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const quem = lerUuid(lerObjeto(corpo, 'corpo'), 'pessoa');
    return paraPartidaDaApi(await this.convites.oferecer(id, codigo, quem));
  }

  @Delete('jogadores/:pessoa')
  async remover(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Param('pessoa') pessoa: string,
  ): Promise<PartidaDaApi> {
    const quem = lerUuid({ pessoa }, 'pessoa');
    return paraPartidaDaApi(await this.convites.remover(id, codigo, quem));
  }

  @Post('organizadores')
  @HttpCode(200)
  async adicionarCoOrganizador(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PartidaDaApi> {
    const quem = lerUuid(lerObjeto(corpo, 'corpo'), 'pessoa');
    return paraPartidaDaApi(await this.organizacao.adicionar(id, codigo, quem));
  }

  @Delete('organizadores/:pessoa')
  async tirarCoOrganizador(
    @QuemEstaLogado() { id }: Pessoa,
    @Param('codigo') codigo: string,
    @Param('pessoa') pessoa: string,
  ): Promise<PartidaDaApi> {
    const quem = lerUuid({ pessoa }, 'pessoa');
    return paraPartidaDaApi(await this.organizacao.tirar(id, codigo, quem));
  }
}
