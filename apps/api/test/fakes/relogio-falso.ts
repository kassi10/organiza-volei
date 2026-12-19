import type { Relogio } from '../../src/aplicacao/portas/relogio.js';

/** Relógio que só anda quando o teste manda. */
export class RelogioFalso implements Relogio {
  private instante: Date;

  constructor(inicio: string) {
    this.instante = new Date(inicio);
  }

  agora(): Date {
    return new Date(this.instante);
  }

  definir(iso: string): void {
    this.instante = new Date(iso);
  }

  avancarMinutos(minutos: number): void {
    this.instante = new Date(this.instante.getTime() + minutos * 60_000);
  }
}
