import { computed, inject, Injectable, signal } from '@angular/core';
import type { PessoaLogada, RespostaDeLogin } from '@voleka/contratos';
import { ApiService } from '../api/api.service';
import { ArmazenamentoService, DA_PESSOA } from '../armazenamento/armazenamento.service';
import { AvisosService } from '../avisos/avisos.service';

const CHAVE = 'vk.token';
/** De quem é o que está guardado neste aparelho, mesmo depois de o login vencer. */
const DONO = `${DA_PESSOA}id`;

/** Quem está logado neste aparelho. */
@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly api = inject(ApiService);
  private readonly armazenamento = inject(ArmazenamentoService);
  private readonly avisos = inject(AvisosService);

  private readonly tokenAtual = signal(this.armazenamento.ler<string>(CHAVE));
  private readonly pessoaAtual = signal<PessoaLogada | null>(null);
  private busca: Promise<void> | null = null;

  readonly token = this.tokenAtual.asReadonly();
  readonly pessoa = this.pessoaAtual.asReadonly();
  /** Tem token, mesmo antes de a API dizer de quem é. */
  readonly logada = computed(() => this.tokenAtual() !== null);

  /** Busca os dados de quem está logado. Falha se a API não responder, sem encerrar a sessão. */
  iniciar(): Promise<void> {
    this.busca ??= this.buscarPessoa().finally(() => (this.busca = null));
    return this.busca;
  }

  entrar({ token, pessoa }: Extract<RespostaDeLogin, { situacao: 'dentro' }>): void {
    if (this.armazenamento.ler<string>(DONO) !== pessoa.id) {
      this.armazenamento.apagarDaPessoa();
      this.armazenamento.gravar(DONO, pessoa.id);
    }
    this.armazenamento.gravar(CHAVE, token);
    this.tokenAtual.set(token);
    this.pessoaAtual.set(pessoa);
    void this.avisos.retomar();
  }

  atualizar(pessoa: PessoaLogada): void {
    this.pessoaAtual.set(pessoa);
  }

  /** Sai deste aparelho na hora. A API é avisada, mas a saída não depende dela. */
  async sair(): Promise<void> {
    const token = this.tokenAtual();
    const semAvisos = this.avisos.desligar();
    this.esquecer();
    this.armazenamento.apagarDaPessoa();
    // Com a sessão encerrada, a API não aceitaria mais apagar a inscrição.
    if (semAvisos) {
      await semAvisos;
    }
    if (token !== null) {
      await this.api.sair(token).catch(() => undefined);
    }
  }

  /** O login não vale mais. O que a pessoa deixou pela metade fica, para quando ela voltar. */
  esquecer(): void {
    this.armazenamento.apagar(CHAVE);
    this.tokenAtual.set(null);
    this.pessoaAtual.set(null);
  }

  private async buscarPessoa(): Promise<void> {
    const token = this.tokenAtual();
    if (token === null) {
      return;
    }
    const pessoa = await this.api.eu();
    if (this.tokenAtual() === token) {
      this.pessoaAtual.set(pessoa);
      void this.avisos.retomar();
    }
  }
}
