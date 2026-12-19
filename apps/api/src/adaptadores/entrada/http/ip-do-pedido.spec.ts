import type { Request } from 'express';
import { ipDoPedido } from './ip-do-pedido.js';

function pedido(cabecalhos: Record<string, string>, conexao?: string): Request {
  return {
    get: (nome: string) => cabecalhos[nome.toLowerCase()],
    socket: { remoteAddress: conexao },
  } as unknown as Request;
}

describe('ipDoPedido', () => {
  it('usa o cabeçalho da Cloudflare, e não o que qualquer um pode inventar', () => {
    const cabecalhos = { 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '198.51.100.1' };

    expect(ipDoPedido(pedido(cabecalhos, '10.0.0.1'))).toBe('203.0.113.7');
  });

  it('sem ele, usa o IP da conexão', () => {
    expect(ipDoPedido(pedido({ 'x-forwarded-for': '198.51.100.1' }, '10.0.0.1'))).toBe('10.0.0.1');
    expect(ipDoPedido(pedido({}))).toBe('');
  });

  it.each([
    ['2001:db8:1:2:aaaa:bbbb:cccc:dddd', '2001:db8:1:2'],
    ['2001:db8:1:2::1', '2001:db8:1:2'],
    ['2001:db8::1', '2001:db8:0:0'],
    ['::1', '0:0:0:0'],
  ])('no IPv6 %s, fica só a rede, porque uma casa tem bilhões de endereços', (ip, rede) => {
    expect(ipDoPedido(pedido({ 'cf-connecting-ip': ip }))).toBe(rede);
  });

  it('entende o IPv4 escrito como IPv6', () => {
    expect(ipDoPedido(pedido({}, '::ffff:203.0.113.7'))).toBe('203.0.113.7');
  });
});
