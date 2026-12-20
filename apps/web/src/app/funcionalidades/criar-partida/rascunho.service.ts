import { computed, inject, Injectable, signal } from '@angular/core';
import type { MeuHorario, NovaPartida } from '@voleka/contratos';
import { Subject } from 'rxjs';
import { ApiService } from '../../nucleo/api/api.service';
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
  private readonly api = inject(ApiService);
  private readonly armazenamento = inject(ArmazenamentoService);
  private readonly guardado = signal(this.ler());
  private readonly hora = signal(new Date());
  private readonly conferido = signal<{ horario: string; meu: MeuHorario } | null>(null);

  /** A pessoa acabou de mudar alguma coisa. */
  readonly mudou = new Subject<void>();
  readonly agora = this.hora.asReadonly();
  /** O que a pessoa já tem no horário escolhido, ou null enquanto não dá para saber. */
  readonly meuHorario = computed(() => {
    const conferido = this.conferido();
    return conferido?.horario === horarioDe(this.guardado().rascunho) ? conferido.meu : null;
  });
  /**
   * O que a pessoa escolheu, com a sugestão no que ela não escolheu. Quem já joga nesse horário cria
   * sem jogar (RN-60), e o que ela tinha escolhido volta se o horário mudar.
   */
  readonly valores = computed(() => {
    const valores = comSugestoes(this.guardado().rascunho, this.agora());
    return this.meuHorario()?.outroJogo ? { ...valores, organizadorJoga: false } : valores;
  });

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

  /** Se não der para conferir, a criação segue, e a API decide. */
  async conferirHorario(): Promise<void> {
    const { rascunho } = this.guardado();
    const horario = horarioDe(rascunho);
    const { data, hora, duracaoMin } = rascunho;
    const meu = await this.api.meuHorario(data, hora, duracaoMin!).catch(() => null);
    if (meu && horario === horarioDe(this.guardado().rascunho)) {
      this.conferido.set({ horario, meu });
    }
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

function horarioDe({ data, hora, duracaoMin }: Rascunho): string {
  return [data, hora, duracaoMin].join(' ');
}
