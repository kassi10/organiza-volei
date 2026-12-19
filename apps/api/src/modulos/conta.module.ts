import { Module } from '@nestjs/common';
import { EuController } from '../adaptadores/entrada/http/eu.controller.js';
import { SairController } from '../adaptadores/entrada/http/sair.controller.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { PessoasPostgres } from '../adaptadores/saida/postgres/pessoas-postgres.js';
import { SessoesPostgres } from '../adaptadores/saida/postgres/sessoes-postgres.js';
import { SegredosDoNode } from '../adaptadores/saida/segredos/segredos-do-node.js';
import { AbrirSessao } from '../aplicacao/login/abrir-sessao.js';
import { IdentificarSessao } from '../aplicacao/login/identificar-sessao.js';
import { Sair } from '../aplicacao/login/sair.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Segredos, SEGREDOS } from '../aplicacao/portas/segredos.js';
import { type Sessoes, SESSOES } from '../aplicacao/portas/sessoes.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';

/** Quem é a pessoa logada. Toda rota protegida por SessaoGuard precisa deste módulo. */
@Module({
  controllers: [EuController, SairController],
  providers: [
    {
      provide: PESSOAS,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new PessoasPostgres(banco),
    },
    {
      provide: SESSOES,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new SessoesPostgres(banco),
    },
    {
      provide: SEGREDOS,
      inject: [CONFIGURACAO],
      useFactory: (configuracao: Configuracao) => new SegredosDoNode(configuracao.segredoDoLogin),
    },
    {
      provide: AbrirSessao,
      inject: [RELOGIO, SESSOES, SEGREDOS],
      useFactory: (relogio: Relogio, sessoes: Sessoes, segredos: Segredos) =>
        new AbrirSessao({ relogio, sessoes, segredos }),
    },
    {
      provide: IdentificarSessao,
      inject: [RELOGIO, SESSOES, SEGREDOS, PESSOAS],
      useFactory: (relogio: Relogio, sessoes: Sessoes, segredos: Segredos, pessoas: Pessoas) =>
        new IdentificarSessao({ relogio, sessoes, segredos, pessoas }),
    },
    {
      provide: Sair,
      inject: [SESSOES, SEGREDOS],
      useFactory: (sessoes: Sessoes, segredos: Segredos) => new Sair({ sessoes, segredos }),
    },
  ],
  exports: [PESSOAS, SEGREDOS, AbrirSessao, IdentificarSessao],
})
export class ContaModule {}
