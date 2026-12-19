import type { Email } from '../portas/envio-de-email.js';
import type { ConteudoDoAviso } from './montar-aviso.js';

const OUTROS_JOGOS = 'Outros jogos com vaga nesse dia:';
const PARAGRAFO = 'margin: 0 0 16px';
const ESPECIAIS: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function emailDoAviso(
  para: string,
  { assunto, paragrafos, jogos, botao }: ConteudoDoAviso,
  origemDoSite: string,
): Email {
  const link = (rota: string) => `${origemDoSite}${rota}`;
  const itens = jogos.map(
    ({ texto, rota }) =>
      `<li style="margin: 0 0 8px"><a href="${link(rota)}" style="color: #1d4ed8">${escapar(texto)}</a></li>`,
  );

  return {
    para,
    assunto,
    texto: [
      assunto,
      ...paragrafos,
      ...(jogos.length > 0
        ? [[OUTROS_JOGOS, ...jogos.map(({ texto, rota }) => `${texto}: ${link(rota)}`)].join('\n')]
        : []),
      `${botao.texto}: ${link(botao.rota)}`,
    ].join('\n\n'),
    html: `<!doctype html>
<html lang="pt-BR">
  <head><meta name="viewport" content="width=device-width"></head>
  <body style="margin: 0; padding: 24px; background: #ffffff; color: #0f172a; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.5">
    <p style="${PARAGRAFO}; font-size: 20px; font-weight: bold">${escapar(assunto)}</p>
    ${paragrafos.map((paragrafo) => `<p style="${PARAGRAFO}">${escapar(paragrafo)}</p>`).join('\n    ')}
    ${itens.length > 0 ? `<p style="margin: 0 0 8px">${OUTROS_JOGOS}</p>\n    <ul style="${PARAGRAFO}; padding-left: 20px">${itens.join('')}</ul>` : ''}
    <p style="margin: 24px 0 0"><a href="${link(botao.rota)}" style="display: inline-block; padding: 12px 20px; border-radius: 10px; background: #1d4ed8; color: #ffffff; font-weight: bold; text-decoration: none">${escapar(botao.texto)}</a></p>
  </body>
</html>`,
  };
}

/** O nome da quadra é escrito por quem cria a partida, e não pode virar HTML no e-mail dos outros. */
function escapar(texto: string): string {
  return texto.replace(/[&<>"']/g, (letra) => ESPECIAIS[letra]);
}
