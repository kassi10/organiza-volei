/**
 * Depois de `de` e até `ate`, com `ate` incluído. Sem `ate`, não tem fim: a data do cadastro vem do
 * relógio do banco, que pode estar um pouco à frente do da API.
 */
export interface Janela {
  de: Date;
  ate: Date | null;
}

/** As contagens do painel do root (D-120). Só números, nunca dados de uma pessoa. */
export interface Medicoes {
  cadastros(): Promise<number>;
  cadastrosNa(janela: Janela): Promise<number>;
  /** Pessoas diferentes que usaram o app logadas depois do instante. */
  ativosDesde(depoisDe: Date): Promise<number>;
  /** Públicas e privadas. */
  partidasCriadasNa(janela: Janela): Promise<number>;
  /** Quem já criou partida e quem criou mais de uma. */
  organizadores(): Promise<{ total: number; recorrentes: number }>;
  pedidosFeitosNa(janela: Janela): Promise<number>;
  /** Respondidos na janela e aprovados, mesmo que a pessoa tenha saído depois. */
  pedidosAprovadosNa(janela: Janela): Promise<number>;
}

export const MEDICOES = Symbol('Medicoes');
