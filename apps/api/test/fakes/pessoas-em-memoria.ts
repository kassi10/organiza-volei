import type { Contato, EdicaoDePessoa, Pessoas } from '../../src/aplicacao/portas/pessoas.js';
import type { Pessoa } from '../../src/dominio/pessoa/pessoa.js';

export class PessoasEmMemoria implements Pessoas {
  readonly todas: Pessoa[] = [];

  async porId(id: string): Promise<Pessoa | null> {
    return this.achar((pessoa) => pessoa.id === id);
  }

  async porEmail(email: string): Promise<Pessoa | null> {
    return this.achar((pessoa) => pessoa.email === email);
  }

  async porGoogleSub(sub: string): Promise<Pessoa | null> {
    return this.achar((pessoa) => pessoa.googleSub === sub);
  }

  async nomesDe(ids: readonly string[]): Promise<Map<string, string>> {
    const achadas = this.todas.filter((pessoa) => ids.includes(pessoa.id));
    return new Map(achadas.map(({ id, nome }) => [id, nome]));
  }

  async porTelefone(telefone: string): Promise<Map<string, string>> {
    const achadas = this.todas.filter((pessoa) => pessoa.telefone === telefone);
    return new Map(achadas.map(({ id, nome }) => [id, nome]));
  }

  async contatosDe(ids: readonly string[]): Promise<Map<string, Contato>> {
    const achadas = this.todas.filter((pessoa) => ids.includes(pessoa.id));
    return new Map(achadas.map(({ id, nome, telefone }) => [id, { nome, telefone }]));
  }

  async travar(): Promise<void> {}

  async criar(nova: Omit<Pessoa, 'id'>): Promise<Pessoa | null> {
    const repetida = this.todas.some(
      (pessoa) =>
        pessoa.email === nova.email ||
        (nova.googleSub !== null && pessoa.googleSub === nova.googleSub),
    );
    if (repetida) {
      return null;
    }
    const pessoa = { ...nova, id: `pessoa-${this.todas.length + 1}` };
    this.todas.push(pessoa);
    return { ...pessoa };
  }

  async ligarGoogle(id: string, sub: string): Promise<void> {
    this.alterar(id, { googleSub: sub });
  }

  async editar(id: string, dados: EdicaoDePessoa): Promise<Pessoa> {
    return this.alterar(id, dados);
  }

  private achar(condicao: (pessoa: Pessoa) => boolean): Pessoa | null {
    const pessoa = this.todas.find(condicao);
    return pessoa ? { ...pessoa } : null;
  }

  private alterar(id: string, dados: Partial<Pessoa>): Pessoa {
    const pessoa = this.todas.find((candidata) => candidata.id === id);
    if (!pessoa) {
      throw new Error(`Pessoa ${id} não existe`);
    }
    return { ...Object.assign(pessoa, dados) };
  }
}
