import { computed, inject, Injectable, signal } from '@angular/core';
import type { NovaPartida } from '@voleka/contratos';
import { Subject } from 'rxjs';
import { ArmazenamentoService, DA_PESSOA } from '../../nucleo/armazenamento/armazenamento.service';
import { comSugestoes, type Falta, oQueFalta, paraEnviar, type Rascunho, VAZIO } from './rascunho';

const CHAVE = `${DA_PESSOA}rascunho`;
const VALIDADE_MS = 24 * 60 * 60_000;

interface Guardado {
  /** A mesma em todas as tentativas, para a API não criar a partida duas vezes. */
  chave: string;
  mudadoEm: number;
  rascunho: Rascunho;
}

/**
 * A partida que a pessoa está criando. Fica guardada no aparelho, porque ela costuma sair no meio
 * para ver a data no grupo. A tela de criar é quem fornece este serviço, e lê o guardado ao abrir.
 */
@Injectable()
export class RascunhoService {
  private readonly armazenamento = inject(ArmazenamentoService);
  private readonly guardado = signal(this.ler());
  private readonly hora = signal(new Date());

  /** A pessoa acabou de mudar alguma coisa. */
  readonly mudou = new Subject<void>();
  readonly agora = this.hora.asReadonly();
  /** O que a pessoa escolheu, com a sugestão no que ela não escolheu. */
  readonly valores = computed(() => comSugestoes(this.guardado().rascunho, this.agora()));

  mudar(mudancas: Partial<Rascunho>): void {
    this.guardado.update(({ chave, rascunho }) => ({
      chave,
      mudadoEm: Date.now(),
      rascunho: { ...rascunho, ...mudancas },
    }));
    this.armazenamento.gravar(CHAVE, this.guardado());
    this.mudou.next();
  }

  /** As sugestões e os prazos dependem da hora, que só anda quando a tela pede. */
  atualizarHora(): void {
    this.hora.set(new Date());
  }

  falta(passo: number): Falta | null {
    return oQueFalta(passo, this.valores(), this.agora());
  }

  paraEnviar(): NovaPartida {
    return paraEnviar(this.valores(), this.guardado().chave);
  }

  apagar(): void {
    this.armazenamento.apagar(CHAVE);
  }

  private ler(): Guardado {
    const guardado = this.armazenamento.ler<Guardado>(CHAVE);
    if (guardado && Date.now() - guardado.mudadoEm <= VALIDADE_MS) {
      // Uma versão nova do site pode ter campos que o rascunho antigo não tem.
      return { ...guardado, rascunho: { ...VAZIO, ...guardado.rascunho } };
    }
    return { chave: crypto.randomUUID(), mudadoEm: Date.now(), rascunho: VAZIO };
  }
}
