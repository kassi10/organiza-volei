import { Module } from '@nestjs/common';
import { NotificacoesController } from '../adaptadores/entrada/http/notificacoes.controller.js';
import { AvisosController } from '../adaptadores/entrada/http/avisos.controller.js';
import { NotificacaoWebPush } from '../adaptadores/saida/push/notificacao-web-push.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { EmailsDeAvisoPostgres } from '../adaptadores/saida/postgres/emails-de-aviso-postgres.js';
import { InscricoesPostgres } from '../adaptadores/saida/postgres/inscricoes-postgres.js';
import { SinoPostgres } from '../adaptadores/saida/postgres/sino-postgres.js';
import { Aparelhos } from '../aplicacao/avisos/aparelhos.js';
import { AvisarDosPedidos } from '../aplicacao/avisos/avisar-dos-pedidos.js';
import { Avisos } from '../aplicacao/avisos/avisos.js';
import { AvisosDosPedidos } from '../aplicacao/avisos/avisos-dos-pedidos.js';
import { EnviarEmailDeAviso } from '../aplicacao/avisos/enviar-email-de-aviso.js';
import { EnviarNotificacaoDeAviso } from '../aplicacao/avisos/enviar-notificacao-de-aviso.js';
import { LembrarDosPedidos } from '../aplicacao/avisos/lembrar-dos-pedidos.js';
import { MeuSino } from '../aplicacao/avisos/meu-sino.js';
import { MontarAviso } from '../aplicacao/avisos/montar-aviso.js';
import { type Agenda, AGENDA } from '../aplicacao/portas/agenda.js';
import { EMAILS_DE_AVISO, type EmailsDeAviso } from '../aplicacao/portas/emails-de-aviso.js';
import { ENVIO_DE_EMAIL, type EnvioDeEmail } from '../aplicacao/portas/envio-de-email.js';
import {
  ENVIO_DE_NOTIFICACAO,
  type EnvioDeNotificacao,
} from '../aplicacao/portas/envio-de-notificacao.js';
import { INSCRICOES, type Inscricoes } from '../aplicacao/portas/inscricoes.js';
import { type Participacoes, PARTICIPACOES } from '../aplicacao/portas/participacoes.js';
import { type Partidas, PARTIDAS } from '../aplicacao/portas/partidas.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Sino, SINO } from '../aplicacao/portas/sino.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';
import { ContaModule } from './conta.module.js';
import { EmailModule } from './email.module.js';
import { RepositoriosDaPartidaModule } from './repositorios-da-partida.module.js';

@Module({
  imports: [ContaModule, EmailModule, RepositoriosDaPartidaModule],
  controllers: [AvisosController, NotificacoesController],
  providers: [
    {
      provide: INSCRICOES,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new InscricoesPostgres(banco),
    },
    {
      provide: SINO,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new SinoPostgres(banco),
    },
    {
      provide: MeuSino,
      inject: [RELOGIO, SINO],
      useFactory: (relogio: Relogio, sino: Sino) => new MeuSino({ relogio, sino }),
    },
    {
      provide: Aparelhos,
      inject: [RELOGIO, TRANSACAO, INSCRICOES],
      useFactory: (relogio: Relogio, transacao: Transacao, inscricoes: Inscricoes) =>
        new Aparelhos({ relogio, transacao, inscricoes }),
    },
    {
      provide: ENVIO_DE_NOTIFICACAO,
      inject: [CONFIGURACAO],
      useFactory: ({ chavesDeNotificacao, origemDoSite }: Configuracao): EnvioDeNotificacao =>
        new NotificacaoWebPush({ chaves: chavesDeNotificacao, origemDoSite }),
    },
    {
      provide: EnviarNotificacaoDeAviso,
      inject: [INSCRICOES, ENVIO_DE_NOTIFICACAO, MontarAviso],
      useFactory: (inscricoes: Inscricoes, envio: EnvioDeNotificacao, montarAviso: MontarAviso) =>
        new EnviarNotificacaoDeAviso({ inscricoes, envio, montarAviso }),
    },
    {
      provide: Avisos,
      inject: [AGENDA, INSCRICOES, SINO, CONFIGURACAO],
      useFactory: (
        agenda: Agenda,
        inscricoes: Inscricoes,
        sino: Sino,
        { chavesDeNotificacao }: Configuracao,
      ) => new Avisos({ agenda, inscricoes, sino, comNotificacao: chavesDeNotificacao !== null }),
    },
    {
      provide: AvisosDosPedidos,
      inject: [AGENDA, PARTIDAS],
      useFactory: (agenda: Agenda, partidas: Partidas) =>
        new AvisosDosPedidos({ agenda, partidas }),
    },
    {
      provide: AvisarDosPedidos,
      inject: [PARTIDAS, PARTICIPACOES, Avisos],
      useFactory: (partidas: Partidas, participacoes: Participacoes, avisos: Avisos) =>
        new AvisarDosPedidos({ partidas, participacoes, avisos }),
    },
    {
      provide: LembrarDosPedidos,
      inject: [PARTIDAS, PARTICIPACOES, Avisos, AvisosDosPedidos],
      useFactory: (
        partidas: Partidas,
        participacoes: Participacoes,
        avisos: Avisos,
        avisosDosPedidos: AvisosDosPedidos,
      ) => new LembrarDosPedidos({ partidas, participacoes, avisos, avisosDosPedidos }),
    },
    {
      provide: MontarAviso,
      inject: [PARTIDAS, PARTICIPACOES, PESSOAS],
      useFactory: (partidas: Partidas, participacoes: Participacoes, pessoas: Pessoas) =>
        new MontarAviso({ partidas, participacoes, pessoas }),
    },
    {
      provide: EMAILS_DE_AVISO,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new EmailsDeAvisoPostgres(banco),
    },
    {
      provide: EnviarEmailDeAviso,
      inject: [AGENDA, PESSOAS, ENVIO_DE_EMAIL, EMAILS_DE_AVISO, MontarAviso, CONFIGURACAO],
      useFactory: (
        agenda: Agenda,
        pessoas: Pessoas,
        envio: EnvioDeEmail,
        emails: EmailsDeAviso,
        montarAviso: MontarAviso,
        { origemDoSite }: Configuracao,
      ) => new EnviarEmailDeAviso({ agenda, pessoas, envio, emails, montarAviso, origemDoSite }),
    },
  ],
  exports: [
    Avisos,
    MeuSino,
    AvisosDosPedidos,
    AvisarDosPedidos,
    LembrarDosPedidos,
    EnviarEmailDeAviso,
    EnviarNotificacaoDeAviso,
  ],
})
export class AvisosModule {}
