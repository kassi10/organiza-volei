import { lerTexto } from './textos.js';

describe('lerTexto', () => {
  it('tira os espaços das pontas e mantém as quebras de linha', () => {
    expect(lerTexto('  Levar água\nEstacionar atrás  ', 100)).toBe('Levar água\nEstacionar atrás');
  });

  it.each(['', '  \n '])('é opcional: %j fica vazio', (texto) => {
    expect(lerTexto(texto, 100)).toBeNull();
  });

  it('conta o tamanho depois de tirar os espaços', () => {
    expect(lerTexto(` ${'a'.repeat(10)} `, 10)).toBe('a'.repeat(10));
    expect(() => lerTexto('a'.repeat(11), 10)).toThrow(
      expect.objectContaining({ codigo: 'TEXTO_LONGO' }),
    );
  });

  it('tira o caractere nulo, que o banco não aceita', () => {
    expect(lerTexto('Arena\u0000 Exemplo', 100)).toBe('Arena Exemplo');
  });
});
