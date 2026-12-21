import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { lerEmail } from '../../dominio/pessoa/email.js';
import type { Agenda } from '../portas/agenda.js';
import type { Codigos } from '../portas/codigos.js';
import type { EnvioDeEmail } from '../portas/envio-de-email.js';
import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Transacao } from '../portas/transacao.js';
import { emailDoCodigo } from './email-do-codigo.js';
import { ESQUECER_CODIGO } from './esquecer-codigo.js';

const MINUTO_MS = 60_000;
const HORA_MS = 60 * MINUTO_MS;
const DIA_MS = 24 * HORA_MS;

const VALIDADE_MS = 10 * MINUTO_MS;
const POR_EMAIL_POR_HORA = 5;
const POR_EMAIL_POR_DIA = 10;
/** Alto, porque as operadoras de celular põem muita gente no mesmo IP. */
const POR_IP_POR_HORA = 30;
/** Sem este, um IP sozinho acabaria com o total do dia, e ninguém mais entraria por e-mail. */
const POR_IP_POR_DIA = 60;
/** Menor que a cota do Brevo, de 300 por dia, para sobrar para os avisos das partidas. */
const TOTAL_POR_DIA = 200;

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  codigos: Codigos;
  segredos: Segredos;
  agenda: Agenda;
  envio: EnvioDeEmail;
}

/** Não diz se o e-mail tem conta, para ninguém descobrir quem usa o Voleka. */
export class PedirCodigo {
  constructor(private readonly deps: Dependencias) {}

  async executar(pedido: { email: string; ip: string }): Promise<void> {
    const email = lerEmail(pedido.email);
    const codigo = this.deps.segredos.novoCodigo();

    const id = await this.guardar(email, codigo, pedido.ip);
    await this.enviar(id, email, codigo);
  }

  private guardar(email: string, codigo: string, ip: string): Promise<string> {
    const { relogio, transacao, codigos, segredos, agenda } = this.deps;
    const agora = relogio.agora();
    const hashDoIp = segredos.hashDoIp(ip);

    return transacao.executar(async () => {
      // Sem a trava, muitos pedidos ao mesmo tempo passariam todos pela contagem.
      await codigos.travarPedidos();
      await this.conferirLimites(email, hashDoIp, agora);

      const id = await codigos.guardar({
        email,
        hash: segredos.hashDoCodigo(email, codigo),
        hashDoIp,
        criadoEm: agora,
        expiraEm: depois(agora, VALIDADE_MS),
      });
      await agenda.agendar({
        tipo: ESQUECER_CODIGO,
        venceEm: depois(agora, DIA_MS),
        dados: { codigoId: id },
      });
      return id;
    });
  }

  private async conferirLimites(email: string, hashDoIp: string, agora: Date): Promise<void> {
    const { codigos } = this.deps;
    const umaHoraAtras = depois(agora, -HORA_MS);
    const umDiaAtras = depois(agora, -DIA_MS);

    if ((await codigos.contar({ desde: depois(agora, -MINUTO_MS), email })) > 0) {
      throw new ErroDeRegra('AGUARDE_PARA_REENVIAR');
    }
    if ((await codigos.contar({ desde: umaHoraAtras, email })) >= POR_EMAIL_POR_HORA) {
      throw new ErroDeRegra('MUITOS_CODIGOS');
    }
    if ((await codigos.contar({ desde: umaHoraAtras, hashDoIp })) >= POR_IP_POR_HORA) {
      throw new ErroDeRegra('MUITOS_CODIGOS');
    }
    if ((await codigos.contar({ desde: umDiaAtras, email })) >= POR_EMAIL_POR_DIA) {
      throw new ErroDeRegra('MUITOS_CODIGOS_HOJE');
    }
    if ((await codigos.contar({ desde: umDiaAtras, hashDoIp })) >= POR_IP_POR_DIA) {
      throw new ErroDeRegra('MUITOS_CODIGOS_HOJE');
    }
    if ((await codigos.contar({ desde: umDiaAtras })) >= TOTAL_POR_DIA) {
      throw new ErroDeRegra('EMAIL_LOTADO');
    }
  }

  /** Fora da transação, para o banco não esperar pelo serviço de e-mail. */
  private async enviar(id: string, email: string, codigo: string): Promise<void> {
    try {
      await this.deps.envio.enviar(emailDoCodigo(email, codigo));
    } catch (erro) {
      console.error(`O código de login não foi enviado: ${(erro as Error).message}`);
      // Sem o código guardado, a pessoa pode pedir outro na hora.
      await this.deps.codigos.apagar(id);
      throw new ErroDeRegra('EMAIL_NAO_ENVIADO');
    }
  }
}

function depois(instante: Date, ms: number): Date {
  return new Date(instante.getTime() + ms);
}
