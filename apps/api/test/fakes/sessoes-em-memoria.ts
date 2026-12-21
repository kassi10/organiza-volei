import type { NovaSessao, Sessao, Sessoes } from '../../src/aplicacao/portas/sessoes.js';

export class SessoesEmMemoria implements Sessoes {
  todas: (Sessao & { hash: string })[] = [];
  private criadas = 0;

  async criar(nova: NovaSessao): Promise<void> {
    this.criadas += 1;
    this.todas.push({ ...nova, id: `sessao-${this.criadas}` });
  }

  async porHash(hash: string): Promise<Sessao | null> {
    const sessao = this.todas.find((candidata) => candidata.hash === hash);
    return sessao ? { ...sessao } : null;
  }

  async renovar(id: string, usadaEm: Date, expiraEm: Date): Promise<void> {
    this.todas = this.todas.map((sessao) =>
      sessao.id === id ? { ...sessao, usadaEm, expiraEm } : sessao,
    );
  }

  async apagarPorHash(hash: string): Promise<void> {
    this.todas = this.todas.filter((sessao) => sessao.hash !== hash);
  }

  async apagarVencidas(pessoaId: string, agora: Date): Promise<void> {
    this.todas = this.todas.filter(
      (sessao) => sessao.pessoaId !== pessoaId || sessao.expiraEm > agora,
    );
  }
}
