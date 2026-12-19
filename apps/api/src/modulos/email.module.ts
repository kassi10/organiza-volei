import { Module } from '@nestjs/common';
import { EmailBrevo } from '../adaptadores/saida/email/email-brevo.js';
import { EmailMailpit } from '../adaptadores/saida/email/email-mailpit.js';
import { ENVIO_DE_EMAIL, type EnvioDeEmail } from '../aplicacao/portas/envio-de-email.js';
import { type Configuracao, CONFIGURACAO } from '../configuracao.js';

/** Serve ao código de login e aos avisos. */
@Module({
  providers: [
    {
      provide: ENVIO_DE_EMAIL,
      inject: [CONFIGURACAO],
      useFactory: ({ email }: Configuracao): EnvioDeEmail =>
        email.servico === 'brevo' ? new EmailBrevo(email) : new EmailMailpit(email.endereco),
    },
  ],
  exports: [ENVIO_DE_EMAIL],
})
export class EmailModule {}
