import type { Email } from '../portas/envio-de-email.js';

/** O código vem primeiro no assunto, para aparecer inteiro na notificação do celular. */
export function emailDoCodigo(para: string, codigo: string): Email {
  return {
    para,
    assunto: `${codigo} é o seu código do Voleka`,
    texto: [
      `Digite este código no Voleka para entrar: ${codigo}`,
      'Ele vale por 10 minutos.',
      'Se não foi você, ignore este e-mail.',
    ].join('\n\n'),
    html: `<!doctype html>
<html lang="pt-BR">
  <body style="margin: 0; padding: 24px; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.5">
    <p style="margin: 0 0 8px">Digite este código no Voleka para entrar:</p>
    <p style="margin: 0 0 16px; font-size: 40px; font-weight: bold; letter-spacing: 6px">${codigo}</p>
    <p style="margin: 0 0 16px">Ele vale por 10 minutos.</p>
    <p style="margin: 0; color: #475569">Se não foi você, ignore este e-mail.</p>
  </body>
</html>`,
  };
}
