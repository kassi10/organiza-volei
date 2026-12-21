import { Module } from '@nestjs/common';
import { PainelController } from '../adaptadores/entrada/http/painel.controller.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { MedicoesPostgres } from '../adaptadores/saida/postgres/medicoes-postgres.js';
import { VerPainel } from '../aplicacao/painel/ver-painel.js';
import { type Medicoes, MEDICOES } from '../aplicacao/portas/medicoes.js';
import { type Partidas, PARTIDAS } from '../aplicacao/portas/partidas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { ContaModule } from './conta.module.js';
import { RepositoriosDaPartidaModule } from './repositorios-da-partida.module.js';

/** O painel do root (D-120). O ContaModule traz o que o SessaoGuard precisa. */
@Module({
  imports: [ContaModule, RepositoriosDaPartidaModule],
  controllers: [PainelController],
  providers: [
    {
      provide: MEDICOES,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new MedicoesPostgres(banco),
    },
    {
      provide: VerPainel,
      inject: [RELOGIO, MEDICOES, PARTIDAS],
      useFactory: (relogio: Relogio, medicoes: Medicoes, partidas: Partidas) =>
        new VerPainel({ relogio, medicoes, partidas }),
    },
  ],
})
export class PainelModule {}
