import { ElementRef, inject, signal } from '@angular/core';
import { codigoDe, mensagemDe } from '../../nucleo/api/erro-da-api';

/** O id do campo onde aparece o erro de cada regra. Os outros aparecem no lugar padrão da tela. */
const CAMPO_DO_ERRO: Record<string, string> = {
  NOME_INVALIDO: 'nome',
  TELEFONE_INVALIDO: 'telefone',
  DATA_INVALIDA: 'dia',
  MENOR_DE_18: 'dia',
  ALTURA_INVALIDA: 'altura',
  HORARIO_INVALIDO: 'data',
  HORARIO_PASSADO: 'data',
  DATA_LONGE: 'data',
  DURACAO_INVALIDA: 'minutos',
  QUADRA_INVALIDA: 'quadra',
  VAGAS_INVALIDAS: 'vagas',
  MINIMO_INVALIDO: 'minimo',
  JA_JOGA_NO_HORARIO: 'organizadorJoga',
  POSICAO_INVALIDA: 'posicoes',
  PRAZO_PARA_FECHAR_INVALIDO: 'prazoParaFechar',
  PRAZO_PARA_DESISTIR_INVALIDO: 'prazoParaDesistir',
  PRECO_INVALIDO: 'preco',
};

/** O id do campo a que o erro da API se refere, ou null. */
export function campoDoErro(erro: unknown): string | null {
  return CAMPO_DO_ERRO[codigoDe(erro) ?? ''] ?? null;
}

/**
 * O envio de um formulário à API: trava o botão enquanto espera e mostra o erro no campo certo.
 * Criar junto com a tela, que é quem tem os campos.
 */
export class Formulario {
  private readonly tela = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly emAndamento = signal(false);
  private readonly erro = signal<{ campo: string; mensagem: string } | null>(null);

  readonly ocupado = this.emAndamento.asReadonly();

  constructor(private readonly campoPadrao = 'geral') {}

  erroEm(campo: string): string | null {
    const erro = this.erro();
    return erro?.campo === campo ? erro.mensagem : null;
  }

  mostrarErro(campo: string, mensagem: string): void {
    this.erro.set({ campo, mensagem });
    this.tela.querySelector<HTMLElement>(`#${campo}`)?.focus();
  }

  /** Traz o campo com erro de volta, quando algo rolou a página depois de ele aparecer. */
  rolarAteOErro(): void {
    const campo = this.erro()?.campo;
    if (campo) {
      this.tela.querySelector(`#${campo}`)?.scrollIntoView({ block: 'center' });
    }
  }

  limpar(): void {
    this.erro.set(null);
  }

  /** Um envio por vez: o segundo toque no botão não faz nada. */
  async enviar(acao: () => Promise<void>): Promise<void> {
    if (this.emAndamento()) {
      return;
    }
    this.emAndamento.set(true);
    this.limpar();
    try {
      await acao();
    } catch (erro) {
      this.mostrarErro(campoDoErro(erro) ?? this.campoPadrao, mensagemDe(erro));
    } finally {
      this.emAndamento.set(false);
    }
  }
}
