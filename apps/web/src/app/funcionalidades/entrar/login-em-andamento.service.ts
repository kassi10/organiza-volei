import { inject, Injectable } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import type { RespostaDeLogin } from '@voleka/contratos';
import { ArmazenamentoService } from '../../nucleo/armazenamento/armazenamento.service';
import { AcaoPendenteService } from '../../nucleo/sessao/acao-pendente.service';
import { SessaoService } from '../../nucleo/sessao/sessao.service';

const CHAVE = 'vk.login';
const VALIDADE_MS = 30 * 60_000;

interface PedidoDeCodigo {
  email: string;
  pedidoEm: number;
}

interface CadastroPendente {
  token: string;
  nomeSugerido: string | null;
  guardadoEm: number;
}

type Guardado = Partial<PedidoDeCodigo> & { cadastro?: CadastroPendente };

/**
 * Onde a pessoa está no login. Fica guardado no aparelho porque ela sai para ler o e-mail, e o
 * iPhone costuma recarregar o site quando ela volta.
 */
@Injectable({ providedIn: 'root' })
export class LoginEmAndamentoService {
  private readonly armazenamento = inject(ArmazenamentoService);
  private readonly sessao = inject(SessaoService);
  private readonly acoes = inject(AcaoPendenteService);
  private readonly router = inject(Router);

  pedido(): PedidoDeCodigo | null {
    const { email, pedidoEm } = this.ler();
    return email && pedidoEm && aindaVale(pedidoEm) ? { email, pedidoEm } : null;
  }

  guardarPedido(email: string): void {
    this.armazenamento.gravar(CHAVE, { email, pedidoEm: Date.now() } satisfies Guardado);
  }

  cadastro(): CadastroPendente | null {
    const { cadastro } = this.ler();
    return cadastro && aindaVale(cadastro.guardadoEm) ? cadastro : null;
  }

  /** Quem tem conta entra e continua o que ia fazer. Quem não tem vai para o cadastro. */
  async concluir(resposta: RespostaDeLogin): Promise<void> {
    if (resposta.situacao === 'dentro') {
      this.armazenamento.apagar(CHAVE);
      this.sessao.entrar(resposta);
      await this.acoes.continuar();
      return;
    }
    const { tokenDeCadastro: token, nomeSugerido } = resposta;
    const cadastro = { token, nomeSugerido, guardadoEm: Date.now() };
    this.armazenamento.gravar(CHAVE, { cadastro } satisfies Guardado);
    await this.router.navigateByUrl('/cadastro', { replaceUrl: true });
  }

  private ler(): Guardado {
    return this.armazenamento.ler<Guardado>(CHAVE) ?? {};
  }
}

function aindaVale(desde: number): boolean {
  return Date.now() - desde < VALIDADE_MS;
}

/** Quem já entrou não vê as telas de login. */
export const semLogin: CanActivateFn = () =>
  !inject(SessaoService).logada() || inject(Router).parseUrl('/jogos');

/** A tela do código precisa saber para qual e-mail ele foi. */
export const comPedidoDeCodigo: CanActivateFn = () =>
  inject(LoginEmAndamentoService).pedido() !== null || inject(Router).parseUrl('/entrar');

/** O cadastro precisa da prova de que o e-mail é da pessoa. */
export const comCadastroPendente: CanActivateFn = () =>
  inject(LoginEmAndamentoService).cadastro() !== null || inject(Router).parseUrl('/entrar');
