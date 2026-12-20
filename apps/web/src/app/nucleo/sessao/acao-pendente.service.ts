import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ArmazenamentoService } from '../armazenamento/armazenamento.service';

const CHAVE = 'vk.acao';
const VALIDADE_MS = 60 * 60_000;
const ROTA_INICIAL = '/jogos';

/** Uma barra só no começo: '//outro.com' seria o endereço de outro site. */
const ROTA_DO_SITE = /^\/(?![/\\])/;

interface AcaoPendente {
  rota: string;
  /** O que a pessoa ia fazer naquela tela, como 'pedir'. */
  acao?: string;
}

/** O que a pessoa ia fazer quando o app pediu o login. Depois dele, a ação continua (D-31). */
@Injectable({ providedIn: 'root' })
export class AcaoPendenteService {
  private readonly armazenamento = inject(ArmazenamentoService);
  private readonly router = inject(Router);

  guardar(acao: AcaoPendente): void {
    this.armazenamento.gravar(CHAVE, { ...acao, guardadaEm: Date.now() });
  }

  /** Vai para onde a pessoa estava, sem deixar a tela de login no caminho do botão voltar. */
  async continuar(): Promise<void> {
    const { rota, acao } = this.tirar() ?? { rota: ROTA_INICIAL };
    // Fora do endereço: quem recebe o link copiado não pode fazer a ação sem tocar em nada.
    const state = acao ? { acao } : undefined;
    await this.router.navigateByUrl(rota, { replaceUrl: true, state });
  }

  private tirar(): AcaoPendente | null {
    const guardada = this.armazenamento.ler<AcaoPendente & { guardadaEm: number }>(CHAVE);
    this.armazenamento.apagar(CHAVE);
    const vale =
      guardada !== null &&
      Date.now() - guardada.guardadaEm <= VALIDADE_MS &&
      ROTA_DO_SITE.test(guardada.rota);
    return vale ? guardada : null;
  }
}
