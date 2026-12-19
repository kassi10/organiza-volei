import { ErroDeRegra } from './erro-de-regra.js';

describe('ErroDeRegra', () => {
  it('traz o código e a mensagem que a pessoa vai ler', () => {
    const erro = new ErroDeRegra('MENOR_DE_18');

    expect(erro).toBeInstanceOf(Error);
    expect(erro.codigo).toBe('MENOR_DE_18');
    expect(erro.message).toBe('O Voleka é só para maiores de 18 anos.');
  });
});
