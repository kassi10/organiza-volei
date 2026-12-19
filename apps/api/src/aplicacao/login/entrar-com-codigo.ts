import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { lerEmail } from '../../dominio/pessoa/email.js';
import type { CodigoDeLogin, Codigos } from '../portas/codigos.js';
import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Transacao } from '../portas/transacao.js';
import type { ConcluirLogin, ResultadoDoLogin } from './concluir-login.js';

const MAXIMO_DE_TENTATIVAS = 5;
const SEIS_DIGITOS = /^\d{6}$/;

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  codigos: Codigos;
  segredos: Segredos;
  concluirLogin: ConcluirLogin;
}

export class EntrarComCodigo {
  constructor(private readonly deps: Dependencias) {}

  async executar(dados: { email: string; codigo: string }): Promise<ResultadoDoLogin> {
    const email = lerEmail(dados.email);
    const codigo = dados.codigo.replace(/\D/g, '');
    // Um código incompleto é um engano, e não um palpite: não gasta tentativa.
    if (!SEIS_DIGITOS.test(codigo)) {
      throw new ErroDeRegra('CODIGO_ERRADO');
    }

    const desfecho = await this.deps.transacao.executar(() => this.conferir(email, codigo));
    // O erro só é lançado aqui, depois de salvar. Lançado dentro da transação, ele desfaria a
    // contagem, e a pessoa teria tentativas sem fim.
    if (desfecho === 'CODIGO_ERRADO' || desfecho === 'CODIGO_VENCIDO') {
      throw new ErroDeRegra(desfecho);
    }
    return desfecho;
  }

  private async conferir(
    email: string,
    codigo: string,
  ): Promise<ResultadoDoLogin | 'CODIGO_ERRADO' | 'CODIGO_VENCIDO'> {
    const { relogio, codigos, segredos, concluirLogin } = this.deps;
    const agora = relogio.agora();

    const guardado = await codigos.ultimoDoEmail(email);
    if (!guardado || !aindaVale(guardado, agora)) {
      return 'CODIGO_VENCIDO';
    }
    if (!segredos.iguais(segredos.hashDoCodigo(email, codigo), guardado.hash)) {
      await codigos.somarTentativa(guardado.id);
      return 'CODIGO_ERRADO';
    }
    await codigos.marcarUsado(guardado.id, agora);
    return concluirLogin.executar({ email, googleSub: null, nomeSugerido: null });
  }
}

function aindaVale({ usadoEm, expiraEm, tentativas }: CodigoDeLogin, agora: Date): boolean {
  return usadoEm === null && agora < expiraEm && tentativas < MAXIMO_DE_TENTATIVAS;
}
