import { Carregamento } from './carregamento';

describe('Carregamento', () => {
  /** Dois pedidos seguidos, para responder na ordem que o teste quiser. */
  function doisPedidos() {
    const respostas: { resolve(dados: string): void; reject(erro: Error): void }[] = [];
    const carregamento = new Carregamento(
      () => new Promise<string>((resolve, reject) => respostas.push({ resolve, reject })),
    );
    const primeiro = carregamento.carregar();
    const segundo = carregamento.carregar();
    return { carregamento, respostas, primeiro, segundo };
  }

  it('a falha atrasada de um pedido anterior não cobre a resposta nova', async () => {
    const { carregamento, respostas, primeiro, segundo } = doisPedidos();
    respostas[1].resolve('nova');
    await segundo;

    respostas[0].reject(new Error('sem conexão'));
    await primeiro;

    expect(carregamento.dados()).toBe('nova');
    expect(carregamento.falha()).toBeNull();
  });

  it('continua carregando até chegar a resposta do último pedido', async () => {
    const { carregamento, respostas, primeiro, segundo } = doisPedidos();
    respostas[0].resolve('antiga');
    await primeiro;
    expect(carregamento.carregando()).toBe(true);
    expect(carregamento.dados()).toBeNull();

    respostas[1].resolve('nova');
    await segundo;
    expect(carregamento.carregando()).toBe(false);
    expect(carregamento.dados()).toBe('nova');
  });

  it('o que chegou de uma ação vale mais que uma busca em andamento', async () => {
    const { carregamento, respostas, primeiro, segundo } = doisPedidos();
    carregamento.receber('da ação');
    expect(carregamento.carregando()).toBe(false);

    respostas[0].resolve('antiga');
    respostas[1].reject(new Error('sem conexão'));
    await Promise.all([primeiro, segundo]);
    expect(carregamento.dados()).toBe('da ação');
    expect(carregamento.falha()).toBeNull();
  });

  it('a falha tira os dados de antes', async () => {
    let resposta = Promise.resolve('antes');
    const carregamento = new Carregamento(() => resposta);
    await carregamento.carregar();

    resposta = Promise.reject(new Error('sem conexão'));
    await carregamento.carregar();

    expect(carregamento.dados()).toBeNull();
    expect(carregamento.falha()).not.toBeNull();
  });
});
