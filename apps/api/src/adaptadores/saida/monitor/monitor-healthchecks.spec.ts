import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { MonitorHealthchecks } from './monitor-healthchecks.js';

describe('MonitorHealthchecks', () => {
  let servidor: Server;
  let url: string;
  let status = 200;
  let chamadas: string[] = [];

  beforeAll(async () => {
    servidor = createServer((pedido, resposta) => {
      chamadas.push(`${pedido.method} ${pedido.url}`);
      resposta.writeHead(status).end();
    });
    await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
    url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/ping`;
  });

  afterAll(() => {
    servidor.close();
  });

  beforeEach(() => {
    status = 200;
    chamadas = [];
  });

  it('chama o endereço do monitor', async () => {
    await new MonitorHealthchecks(url).avisarExecucao();

    expect(chamadas).toEqual(['GET /ping']);
  });

  it('não faz nada sem endereço configurado', async () => {
    await expect(new MonitorHealthchecks(null).avisarExecucao()).resolves.toBeUndefined();
  });

  it('lança erro, sem mostrar o endereço, quando o monitor recusa o aviso', async () => {
    status = 404;

    await expect(new MonitorHealthchecks(url).avisarExecucao()).rejects.toThrow(
      /^healthchecks\.io respondeu 404$/,
    );
  });
});
