import { Module } from '@nestjs/common';
import { PartidasController } from '../adaptadores/entrada/http/partidas.controller.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { PartidasPostgres } from '../adaptadores/saida/postgres/partidas-postgres.js';
import { CriarPartida } from '../aplicacao/partida/criar-partida.js';
import { ListarJogos } from '../aplicacao/partida/listar-jogos.js';
import { MinhasPartidas } from '../aplicacao/partida/minhas-partidas.js';
import { VerPartida } from '../aplicacao/partida/ver-partida.js';
import { type Partidas, PARTIDAS } from '../aplicacao/portas/partidas.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Segredos, SEGREDOS } from '../aplicacao/portas/segredos.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { ContaModule } from './conta.module.js';

@Module({
  imports: [ContaModule],
  controllers: [PartidasController],
  providers: [
    {
      provide: PARTIDAS,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new PartidasPostgres(banco),
    },
    {
      provide: CriarPartida,
      inject: [RELOGIO, TRANSACAO, PARTIDAS, PESSOAS, SEGREDOS],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        partidas: Partidas,
        pessoas: Pessoas,
        segredos: Segredos,
      ) => new CriarPartida({ relogio, transacao, partidas, pessoas, segredos }),
    },
    {
      provide: ListarJogos,
      inject: [RELOGIO, PARTIDAS, PESSOAS],
      useFactory: (relogio: Relogio, partidas: Partidas, pessoas: Pessoas) =>
        new ListarJogos({ relogio, partidas, pessoas }),
    },
    {
      provide: VerPartida,
      inject: [RELOGIO, PARTIDAS, PESSOAS],
      useFactory: (relogio: Relogio, partidas: Partidas, pessoas: Pessoas) =>
        new VerPartida({ relogio, partidas, pessoas }),
    },
    {
      provide: MinhasPartidas,
      inject: [RELOGIO, PARTIDAS, PESSOAS],
      useFactory: (relogio: Relogio, partidas: Partidas, pessoas: Pessoas) =>
        new MinhasPartidas({ relogio, partidas, pessoas }),
    },
  ],
})
export class PartidaModule {}
