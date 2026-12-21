import { Module } from '@nestjs/common';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { ParticipacoesPostgres } from '../adaptadores/saida/postgres/participacoes-postgres.js';
import { PartidasPostgres } from '../adaptadores/saida/postgres/partidas-postgres.js';
import { PARTICIPACOES } from '../aplicacao/portas/participacoes.js';
import { PARTIDAS } from '../aplicacao/portas/partidas.js';

/** As partidas são lidas por quem mexe nelas e por quem avisa as pessoas. */
@Module({
  providers: [
    {
      provide: PARTIDAS,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new PartidasPostgres(banco),
    },
    {
      provide: PARTICIPACOES,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new ParticipacoesPostgres(banco),
    },
  ],
  exports: [PARTIDAS, PARTICIPACOES],
})
export class RepositoriosDaPartidaModule {}
