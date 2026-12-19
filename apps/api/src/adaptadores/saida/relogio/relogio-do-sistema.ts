import type { Relogio } from '../../../aplicacao/portas/relogio.js';

export class RelogioDoSistema implements Relogio {
  agora(): Date {
    return new Date();
  }
}
