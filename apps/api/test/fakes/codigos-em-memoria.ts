import type {
  CodigoDeLogin,
  Codigos,
  FiltroDeCodigos,
  NovoCodigo,
} from '../../src/aplicacao/portas/codigos.js';

type Guardado = Omit<CodigoDeLogin, 'email' | 'hash'> & {
  email: string | null;
  hash: string | null;
  hashDoIp: string | null;
  criadoEm: Date;
};

export class CodigosEmMemoria implements Codigos {
  todos: Guardado[] = [];
  private criados = 0;

  async travarPedidos(): Promise<void> {}

  async contar({ desde, email, hashDoIp }: FiltroDeCodigos): Promise<number> {
    return this.todos.filter(
      (codigo) =>
        codigo.criadoEm > desde &&
        (email === undefined || codigo.email === email) &&
        (hashDoIp === undefined || codigo.hashDoIp === hashDoIp),
    ).length;
  }

  async guardar(novo: NovoCodigo): Promise<string> {
    this.criados += 1;
    const id = `codigo-${this.criados}`;
    this.todos.push({ ...novo, id, tentativas: 0, usadoEm: null });
    return id;
  }

  async ultimoDoEmail(email: string): Promise<CodigoDeLogin | null> {
    const codigo = this.todos.findLast((candidato) => candidato.email === email);
    return codigo ? ({ ...codigo } as CodigoDeLogin) : null;
  }

  async somarTentativa(id: string): Promise<void> {
    this.achar(id).tentativas += 1;
  }

  async marcarUsado(id: string, agora: Date): Promise<void> {
    this.achar(id).usadoEm = agora;
  }

  async apagar(id: string): Promise<void> {
    this.todos = this.todos.filter((codigo) => codigo.id !== id);
  }

  async esquecer(id: string): Promise<void> {
    Object.assign(this.achar(id), { email: null, hash: null, hashDoIp: null });
  }

  private achar(id: string): Guardado {
    const codigo = this.todos.find((candidato) => candidato.id === id);
    if (!codigo) {
      throw new Error(`Código ${id} não existe`);
    }
    return codigo;
  }
}
