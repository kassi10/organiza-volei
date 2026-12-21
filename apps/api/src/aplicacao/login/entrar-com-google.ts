import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { lerEmail } from '../../dominio/pessoa/email.js';
import type { LoginGoogle } from '../portas/login-google.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Transacao } from '../portas/transacao.js';
import type { ConcluirLogin, ResultadoDoLogin } from './concluir-login.js';

interface Dependencias {
  google: LoginGoogle;
  pessoas: Pessoas;
  transacao: Transacao;
  concluirLogin: ConcluirLogin;
}

export class EntrarComGoogle {
  constructor(private readonly deps: Dependencias) {}

  async executar(credencial: string): Promise<ResultadoDoLogin> {
    const { google, pessoas, transacao, concluirLogin } = this.deps;
    const conta = await google.conferir(credencial);
    if (!conta) {
      throw new ErroDeRegra('GOOGLE_RECUSADO');
    }

    return transacao.executar(async () => {
      // Sem a garantia, o endereço pode ter mudado de dono, e o Google abriria a conta de outra
      // pessoa. Quem já entrou com esta mesma conta Google não precisa dela (D-88).
      if (!conta.emailGarantido && !(await pessoas.porGoogleSub(conta.sub))) {
        throw new ErroDeRegra('CONFIRME_POR_CODIGO');
      }
      return concluirLogin.executar({
        email: lerEmail(conta.email),
        googleSub: conta.sub,
        nomeSugerido: conta.nome,
      });
    });
  }
}
