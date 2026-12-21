const TEMPO_LIMITE_MS = 10_000;

/** Manda um JSON por HTTP. O Render grátis bloqueia as portas de SMTP, e por isso o e-mail vai assim. */
export function postarJson(
  url: string,
  corpo: unknown,
  cabecalhos: Record<string, string> = {},
): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...cabecalhos },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
  });
}
