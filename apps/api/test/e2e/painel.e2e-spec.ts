import type { NovaPartida, Painel } from '@voleka/contratos';
import { randomUUID } from 'node:crypto';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { type AppDeTeste, iniciarAppDeTeste, type PessoaDoTeste } from './app-de-teste.js';

describe('Painel do root', () => {
  let api: AppDeTeste;
  let dono: PessoaDoTeste;
  let ana: PessoaDoTeste;

  beforeAll(async () => {
    process.env.EMAILS_ROOT = 'dono@exemplo.com';
    api = await iniciarAppDeTeste();
  });

  afterAll(async () => {
    await api?.parar();
    delete process.env.EMAILS_ROOT;
  });

  beforeEach(async () => {
    await api.teste.limpar();
    dono = await api.entrar('Dono Teste');
    ana = await api.entrar('Ana Souza');
  });

  const novaPartida = (): NovaPartida => ({ ...dadosDaPartida(), chave: randomUUID() });

  it('sem login dá 401, e quem não é root recebe 403 (RN-119)', async () => {
    await api.chamar('get', '/painel').expect(401);
    await api.chamar('get', '/painel', ana).expect(403);
  });

  it('o root vê os números (RN-119 e D-120)', async () => {
    await api.chamar('post', '/partidas', ana).send(novaPartida()).expect(201);

    const { body } = await api.chamar('get', '/painel', dono).expect(200);

    expect(body).toEqual({
      cadastros: { total: 2, novos: { semana: 2, anterior: 0 } },
      ativos: { semana: 2, mes: 2 },
      jogosAgora: { abertos: 1, confirmados: 0, aguardando: 0 },
      jogosCriados: { semana: 1, anterior: 0 },
      organizadores: { total: 1, recorrentes: 0 },
      pedidos: { feitos: { semana: 0, anterior: 0 }, aprovados: { semana: 0, anterior: 0 } },
    } satisfies Painel);
  });

  it('a resposta só tem números, sem nome, e-mail ou telefone (D-120)', async () => {
    await api.chamar('post', '/partidas', ana).send(novaPartida()).expect(201);

    const { body } = await api.chamar('get', '/painel', dono).expect(200);

    const folhas = (valor: unknown): unknown[] =>
      typeof valor === 'object' && valor !== null ? Object.values(valor).flatMap(folhas) : [valor];
    expect(folhas(body).length).toBeGreaterThan(0);
    expect(folhas(body).every((folha) => typeof folha === 'number')).toBe(true);
    const texto = JSON.stringify(body);
    for (const proibido of ['@', 'Ana', '+55']) {
      expect(texto).not.toContain(proibido);
    }
  });
});
