import { Module } from '@nestjs/common';
import { createRemoteJWKSet } from 'jose';
import { LoginController } from '../adaptadores/entrada/http/login.controller.js';
import { EmailBrevo } from '../adaptadores/saida/email/email-brevo.js';
import { EmailMailpit } from '../adaptadores/saida/email/email-mailpit.js';
import { CHAVES_DO_GOOGLE, GoogleJwt } from '../adaptadores/saida/google/google-jwt.js';
import { BancoPostgres } from '../adaptadores/saida/postgres/banco-postgres.js';
import { CodigosPostgres } from '../adaptadores/saida/postgres/codigos-postgres.js';
import { AbrirSessao } from '../aplicacao/login/abrir-sessao.js';
import { ConcluirLogin } from '../aplicacao/login/concluir-login.js';
import { EntrarComCodigo } from '../aplicacao/login/entrar-com-codigo.js';
import { EntrarComGoogle } from '../aplicacao/login/entrar-com-google.js';
import { EsquecerCodigo } from '../aplicacao/login/esquecer-codigo.js';
import { PedirCodigo } from '../aplicacao/login/pedir-codigo.js';
import { type Agenda, AGENDA } from '../aplicacao/portas/agenda.js';
import { type Codigos, CODIGOS } from '../aplicacao/portas/codigos.js';
import { ENVIO_DE_EMAIL, type EnvioDeEmail } from '../aplicacao/portas/envio-de-email.js';
import { LOGIN_GOOGLE, type LoginGoogle } from '../aplicacao/portas/login-google.js';
import { type Pessoas, PESSOAS } from '../aplicacao/portas/pessoas.js';
import { type Relogio, RELOGIO } from '../aplicacao/portas/relogio.js';
import { type Segredos, SEGREDOS } from '../aplicacao/portas/segredos.js';
import { type Transacao, TRANSACAO } from '../aplicacao/portas/transacao.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';
import { ContaModule } from './conta.module.js';

@Module({
  imports: [ContaModule],
  controllers: [LoginController],
  providers: [
    {
      provide: CODIGOS,
      inject: [BancoPostgres],
      useFactory: (banco: BancoPostgres) => new CodigosPostgres(banco),
    },
    {
      provide: ENVIO_DE_EMAIL,
      inject: [CONFIGURACAO],
      useFactory: ({ email }: Configuracao): EnvioDeEmail =>
        email.servico === 'brevo' ? new EmailBrevo(email) : new EmailMailpit(email.endereco),
    },
    {
      provide: PedirCodigo,
      inject: [RELOGIO, TRANSACAO, CODIGOS, SEGREDOS, AGENDA, ENVIO_DE_EMAIL],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        codigos: Codigos,
        segredos: Segredos,
        agenda: Agenda,
        envio: EnvioDeEmail,
      ) => new PedirCodigo({ relogio, transacao, codigos, segredos, agenda, envio }),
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
      provide: EntrarComCodigo,
      inject: [RELOGIO, TRANSACAO, CODIGOS, SEGREDOS, ConcluirLogin],
      useFactory: (
        relogio: Relogio,
        transacao: Transacao,
        codigos: Codigos,
        segredos: Segredos,
        concluirLogin: ConcluirLogin,
      ) => new EntrarComCodigo({ relogio, transacao, codigos, segredos, concluirLogin }),
    },
    {
      provide: LOGIN_GOOGLE,
      inject: [CONFIGURACAO],
      useFactory: ({ clienteDoGoogle }: Configuracao) =>
        new GoogleJwt(clienteDoGoogle, createRemoteJWKSet(CHAVES_DO_GOOGLE)),
    },
    {
      provide: EntrarComGoogle,
      inject: [LOGIN_GOOGLE, PESSOAS, TRANSACAO, ConcluirLogin],
      useFactory: (
        google: LoginGoogle,
        pessoas: Pessoas,
        transacao: Transacao,
        concluirLogin: ConcluirLogin,
      ) => new EntrarComGoogle({ google, pessoas, transacao, concluirLogin }),
    },
    {
      provide: EsquecerCodigo,
      inject: [CODIGOS],
      useFactory: (codigos: Codigos) => new EsquecerCodigo(codigos),
    },
  ],
  exports: [EsquecerCodigo],
})
export class LoginModule {}
