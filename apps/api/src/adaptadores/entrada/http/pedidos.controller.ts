import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { PedidosDaPartida as PedidosDaApi } from '@voleka/contratos';
import {
  PedidosDaPartida,
  type PedidosVistos,
} from '../../../aplicacao/participacao/pedidos-da-partida.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';
import { lerObjeto, lerOpcao, lerUuid, ouNulo } from './ler-corpo.js';
import { paraPartidaDaApi } from './para-partida-da-api.js';
import { QuemEstaLogado } from './pessoa-logada.decorator.js';
import { SessaoGuard } from './sessao.guard.js';

const MOTIVOS = ['time-fechado', 'nivel', 'historico'] as const;
/** Bem mais que os pedidos de uma partida de 40 vagas. */
const MAXIMO_POR_VEZ = 200;

/** Só para quem organiza: é aqui que aparecem o telefone e a mensagem de quem pediu. */
@Controller('partidas/:codigo/pedidos')
@UseGuards(SessaoGuard)
export class PedidosController {
  constructor(private readonly pedidos: PedidosDaPartida) {}

  @Get()
  async ver(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
  ): Promise<PedidosDaApi> {
    return paraPedidosDaApi(await this.pedidos.ver(pessoa.id, codigo));
  }

  @Post('aprovar')
  @HttpCode(200)
  async aprovar(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() corpo: unknown,
  ): Promise<PedidosDaApi> {
    const { pessoas } = lerObjeto(corpo, 'corpo');
    if (!Array.isArray(pessoas) || pessoas.length > MAXIMO_POR_VEZ) {
      throw new BadRequestException('Valor errado em: pessoas');
    }
    const ids = pessoas.map((id: unknown) => lerUuid({ pessoas: id }, 'pessoas'));
    return paraPedidosDaApi(await this.pedidos.aprovar(pessoa.id, codigo, ids));
  }

  @Post('recusar')
  @HttpCode(200)
  async recusar(
    @QuemEstaLogado() pessoa: Pessoa,
    @Param('codigo') codigo: string,
    @Body() recebido: unknown,
  ): Promise<PedidosDaApi> {
    const corpo = lerObjeto(recebido, 'corpo');
    const quem = lerUuid(corpo, 'pessoa');
    const motivo = ouNulo(corpo, 'motivo', (c, campo) => lerOpcao(c, campo, MOTIVOS));
    return paraPedidosDaApi(await this.pedidos.recusar(pessoa.id, codigo, quem, motivo));
  }
}

function paraPedidosDaApi({ partida, pedidos, respostas }: PedidosVistos): PedidosDaApi {
  return {
    partida: paraPartidaDaApi(partida),
    pedidos: pedidos.map(({ pessoaId, pedidoEm, ...pedido }) => ({
      ...pedido,
      pessoa: pessoaId,
      pedidoEm: pedidoEm.toISOString(),
    })),
    respostas: respostas.map(({ pessoaId, em, ...resposta }) => ({
      ...resposta,
      pessoa: pessoaId,
      em: em?.toISOString() ?? null,
    })),
  };
}
