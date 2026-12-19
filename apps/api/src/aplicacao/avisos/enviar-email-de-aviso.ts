import type { Agenda } from '../portas/agenda.js';
import type { EmailsDeAviso } from '../portas/emails-de-aviso.js';
import type { EnvioDeEmail } from '../portas/envio-de-email.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { Pessoas } from '../portas/pessoas.js';
import { ENVIAR_EMAIL_DE_AVISO, type TipoDeAviso } from './avisos.js';
import { emailDoAviso } from './email-do-aviso.js';
import type { MontarAviso } from './montar-aviso.js';

const HORA_MS = 60 * 60_000;
const JANELA_MS = 24 * HORA_MS;
/** O Brevo dá 300 por dia, e o código de login pode usar 200 (D-100). */
const LIMITE = 100;

interface Dependencias {
  agenda: Agenda;
  pessoas: Pessoas;
  envio: EnvioDeEmail;
  emails: EmailsDeAviso;
  montarAviso: MontarAviso;
  origemDoSite: string;
}

export class EnviarEmailDeAviso implements ExecutorDeTarefa {
  readonly tipo = ENVIAR_EMAIL_DE_AVISO;

  constructor(private readonly deps: Dependencias) {}

  async executar(dados: Record<string, unknown>, agora: Date): Promise<void> {
    const { agenda, pessoas, envio, emails, montarAviso, origemDoSite } = this.deps;
    const pessoaId = String(dados.pessoaId);
    const aviso = { tipo: dados.aviso as TipoDeAviso, codigo: String(dados.codigo) };

    const pessoa = await pessoas.porId(pessoaId);
    const conteudo = pessoa && (await montarAviso.executar(pessoaId, aviso, agora));
    if (!conteudo) {
      return;
    }
    if ((await emails.quantosDesde(new Date(agora.getTime() - JANELA_MS))) >= LIMITE) {
      const daquiAUmaHora = new Date(agora.getTime() + HORA_MS);
      await agenda.agendar({ tipo: this.tipo, venceEm: daquiAUmaHora, dados });
      return;
    }
    await envio.enviar(emailDoAviso(pessoa.email, conteudo, origemDoSite));
    await emails.registrar(agora);
  }
}
