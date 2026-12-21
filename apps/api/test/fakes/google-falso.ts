import type { ContaGoogle, LoginGoogle } from '../../src/aplicacao/portas/login-google.js';

/** Aceita só as credenciais que o teste cadastrar. */
export class GoogleFalso implements LoginGoogle {
  private readonly contas = new Map<string, ContaGoogle>();

  aceitar(credencial: string, conta: Partial<ContaGoogle> = {}): void {
    this.contas.set(credencial, {
      sub: 'google-ana',
      email: 'ana@gmail.com',
      nome: 'Ana Souza',
      emailGarantido: true,
      ...conta,
    });
  }

  async conferir(credencial: string): Promise<ContaGoogle | null> {
    return this.contas.get(credencial) ?? null;
  }
}
