import { createECDH, randomBytes } from 'node:crypto';
import type { Inscricao } from '../../src/aplicacao/portas/inscricoes.js';

/** O que o navegador de um aparelho manda ao permitir notificações, com chaves de verdade. */
export function inscricaoDeTeste(aparelho = 'celular'): Inscricao {
  return {
    endereco: `https://fcm.googleapis.com/fcm/send/${aparelho}`,
    p256dh: createECDH('prime256v1').generateKeys('base64url'),
    auth: randomBytes(16).toString('base64url'),
  };
}
