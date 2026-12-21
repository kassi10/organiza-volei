import type {
  Inscricao,
  InscricaoGuardada,
  Inscricoes,
} from '../../src/aplicacao/portas/inscricoes.js';

export class InscricoesEmMemoria implements Inscricoes {
  todas: (InscricaoGuardada & { inscritaEm: Date })[] = [];
  private proximoId = 1;

  async guardar(pessoaId: string, inscricao: Inscricao, agora: Date): Promise<void> {
    const antiga = this.todas.find(({ endereco }) => endereco === inscricao.endereco);
    const id = antiga?.id ?? `aparelho-${this.proximoId++}`;
    this.todas = this.todas.filter((uma) => uma !== antiga);
    this.todas.push({ ...inscricao, id, pessoaId, inscritaEm: agora });
  }

  async manterAsMaisNovas(pessoaId: string, quantas: number): Promise<void> {
    const dela = this.todas
      .filter((uma) => uma.pessoaId === pessoaId)
      .toSorted((a, b) => b.inscritaEm.getTime() - a.inscritaEm.getTime());
    const sobram = new Set(dela.slice(quantas));
    this.todas = this.todas.filter((uma) => !sobram.has(uma));
  }

  async porId(id: string): Promise<InscricaoGuardada | null> {
    return this.todas.find((uma) => uma.id === id) ?? null;
  }

  async idsDaPessoa(pessoaId: string): Promise<string[]> {
    return this.todas.filter((uma) => uma.pessoaId === pessoaId).map(({ id }) => id);
  }

  async apagar(id: string): Promise<void> {
    this.todas = this.todas.filter((uma) => uma.id !== id);
  }

  async apagarDaPessoa(pessoaId: string, endereco: string): Promise<void> {
    this.todas = this.todas.filter((uma) => uma.pessoaId !== pessoaId || uma.endereco !== endereco);
  }
}
