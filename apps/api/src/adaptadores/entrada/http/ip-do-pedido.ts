import { isIPv6 } from 'node:net';
import type { Request } from 'express';

const GRUPOS_DO_IPV6 = 8;
const GRUPOS_DA_REDE = 4;

/**
 * De onde veio o pedido, para limitar abusos. O Render fica atrás da Cloudflare, que escreve o
 * CF-Connecting-IP. Qualquer um pode inventar o X-Forwarded-For, e por isso ele é ignorado.
 */
export function ipDoPedido(requisicao: Request): string {
  const ip = requisicao.get('CF-Connecting-IP') ?? requisicao.socket.remoteAddress ?? '';
  const ipv4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1] ?? ip;
  return isIPv6(ipv4) ? redeDoIpv6(ipv4) : ipv4;
}

/** Só a primeira metade: com a outra, uma única casa tem bilhões de endereços. */
function redeDoIpv6(ip: string): string {
  const [inicio, fim] = ip.split('::').map((parte) => parte.split(':').filter(Boolean));
  const zeros = fim ? GRUPOS_DO_IPV6 - inicio.length - fim.length : 0;
  return [...inicio, ...Array<string>(zeros).fill('0'), ...(fim ?? [])]
    .slice(0, GRUPOS_DA_REDE)
    .join(':');
}
