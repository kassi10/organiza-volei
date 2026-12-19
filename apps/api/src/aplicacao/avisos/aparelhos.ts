import type { Inscricao, Inscricoes } from '../portas/inscricoes.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';

const MAXIMO_POR_PESSOA = 10;

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  inscricoes: Inscricoes;
}

/** Os aparelhos em que a pessoa permitiu notificações. */
export class Aparelhos {
  constructor(private readonly deps: Dependencias) {}

  async inscrever(pessoaId: string, inscricao: Inscricao): Promise<void> {
    const { relogio, transacao, inscricoes } = this.deps;
    await transacao.executar(async () => {
      await inscricoes.guardar(pessoaId, inscricao, relogio.agora());
      await inscricoes.manterAsMaisNovas(pessoaId, MAXIMO_POR_PESSOA);
    });
  }

  /** Quem sai da conta neste aparelho não recebe mais avisos nele (D-104). */
  async esquecer(pessoaId: string, endereco: string): Promise<void> {
    await this.deps.inscricoes.apagarDaPessoa(pessoaId, endereco);
  }
}
