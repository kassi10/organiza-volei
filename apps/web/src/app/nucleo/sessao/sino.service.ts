import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiService } from '../api/api.service';
import { SessaoService } from './sessao.service';

/** Trocar de tela depressa não precisa perguntar de novo. */
const ESPERA_MS = 30_000;

/** Quantas notificações novas a pessoa tem (RN-133). */
@Injectable({ providedIn: 'root' })
export class SinoService {
  private readonly api = inject(ApiService);
  private readonly sessao = inject(SessaoService);

  private readonly contagem = signal<{ token: string; quantas: number } | null>(null);
  private ultimaBusca: { token: string; em: number } | null = null;

  /** Quem trocou de conta não vê o número da outra. */
  readonly novas = computed(() => {
    const contagem = this.contagem();
    return contagem?.token === this.sessao.token() ? (contagem?.quantas ?? 0) : 0;
  });

  /** Sem resposta, fica o número de antes: o sino não é motivo para mostrar um erro. */
  async atualizar(): Promise<void> {
    const token = this.sessao.token();
    const agora = Date.now();
    const recente = this.ultimaBusca?.token === token && agora - this.ultimaBusca!.em < ESPERA_MS;
    if (token === null || recente) {
      return;
    }
    const busca = (this.ultimaBusca = { token, em: agora });
    try {
      const { quantas } = await this.api.notificacoesNovas();
      if (this.ultimaBusca === busca) {
        this.contagem.set({ token, quantas });
      }
    } catch {
      this.ultimaBusca = null;
    }
  }

  /** A pessoa viu a lista. Uma busca que estava no caminho traria o número de antes. */
  async ler(ate: string): Promise<void> {
    const token = this.sessao.token();
    if (token === null) {
      return;
    }
    this.ultimaBusca = { token, em: Date.now() };
    this.contagem.set({ token, quantas: 0 });
    await this.api.marcarNotificacoesLidas(ate).catch(() => (this.ultimaBusca = null));
  }
}
