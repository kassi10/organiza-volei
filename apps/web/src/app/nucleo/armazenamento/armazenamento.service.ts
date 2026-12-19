import { Injectable } from '@angular/core';

/**
 * O localStorage, sem quebrar quando o navegador o bloqueia. Nesse caso, os dados valem só até a
 * página fechar.
 */
@Injectable({ providedIn: 'root' })
export class ArmazenamentoService {
  private readonly memoria = new Map<string, string>();

  ler<T>(chave: string): T | null {
    try {
      return JSON.parse(this.lerTexto(chave) ?? 'null') as T | null;
    } catch {
      return null;
    }
  }

  gravar(chave: string, valor: unknown): void {
    const texto = JSON.stringify(valor);
    try {
      localStorage.setItem(chave, texto);
    } catch {
      this.memoria.set(chave, texto);
    }
  }

  apagar(chave: string): void {
    this.memoria.delete(chave);
    try {
      localStorage.removeItem(chave);
    } catch {
      // Bloqueado: nada foi guardado lá.
    }
  }

  private lerTexto(chave: string): string | null {
    try {
      return this.memoria.get(chave) ?? localStorage.getItem(chave);
    } catch {
      return null;
    }
  }
}
