import { Module } from '@nestjs/common';
import { CadastroController } from '../adaptadores/entrada/http/cadastro.controller.js';
import { EuController } from '../adaptadores/entrada/http/eu.controller.js';
import { SairController } from '../adaptadores/entrada/http/sair.controller.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { PessoasPostgres } from '../adaptadores/saida/postgres/pessoas-postgres.js';
import { SessoesPostgres } from '../adaptadores/saida/postgres/sessoes-postgres.js';
import { SegredosDoNode } from '../adaptadores/saida/segredos/segredos-do-node.js';
import { CadastrarPessoa } from '../aplicacao/conta/cadastrar-pessoa.js';
import { EditarPerfil } from '../aplicacao/conta/editar-perfil.js';
import { AbrirSessao } from '../aplicacao/login/abrir-sessao.js';
import { ConcluirLogin } from '../aplicacao/login/concluir-login.js';
import { IdentificarSessao } from '../aplicacao/login/identificar-sessao.js';
import { Sair } from '../aplicacao/login/sair.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Segredos, SEGREDOS } from '../aplicacao/portas/segredos.js';
import { type Sessoes, SESSOES } from '../aplicacao/portas/sessoes.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';

/** A conta e quem é a pessoa logada. Toda rota protegida por SessaoGuard precisa deste módulo. */
@Module({
  controllers: [CadastroController, EuController, SairController],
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
      provide: ConcluirLogin,
      inject: [RELOGIO, PESSOAS, SEGREDOS, AbrirSessao],
      useFactory: (
        relogio: Relogio,
        pessoas: Pessoas,
        segredos: Segredos,
        abrirSessao: AbrirSessao,
      ) => new ConcluirLogin({ relogio, pessoas, segredos, abrirSessao }),
    },
    {
      provide: CadastrarPessoa,
      inject: [RELOGIO, TRANSACAO, PESSOAS, SEGREDOS, ConcluirLogin],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        pessoas: Pessoas,
        segredos: Segredos,
        concluirLogin: ConcluirLogin,
      ) => new CadastrarPessoa({ relogio, transacao, pessoas, segredos, concluirLogin }),
    },
    {
      provide: EditarPerfil,
      inject: [PESSOAS],
      useFactory: (pessoas: Pessoas) => new EditarPerfil(pessoas),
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
  exports: [PESSOAS, SEGREDOS, AbrirSessao, ConcluirLogin, IdentificarSessao],
})
export class ContaModule {}
