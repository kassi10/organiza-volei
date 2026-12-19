import { Injectable } from '@angular/core';
import type { FiltroDaLista, ResumoDaPartida } from '@voleka/contratos';

/**
 * A última lista que a pessoa viu. Ao voltar de uma partida, ela aparece na hora e a tela volta ao
 * mesmo ponto, enquanto a lista nova não chega.
 */
@Injectable({ providedIn: 'root' })
export class ListaAnteriorService {
  private anterior: { filtro: string; jogos: ResumoDaPartida[] } | null = null;

  guardar(filtro: FiltroDaLista, jogos: ResumoDaPartida[]): void {
    this.anterior = { filtro: JSON.stringify(filtro), jogos };
  }

  /** Só se os filtros forem os mesmos. */
  ler(filtro: FiltroDaLista): ResumoDaPartida[] | null {
    return this.anterior?.filtro === JSON.stringify(filtro) ? this.anterior.jogos : null;
  }
}
