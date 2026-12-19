import { SegredosDoNode } from './segredos-do-node.js';

const AGORA = new Date('2026-12-19T12:00:00Z');
const DAQUI_A_POUCO = new Date('2026-12-19T12:30:00Z');
const CADASTRO = { email: 'ana@exemplo.com', googleSub: 'google-1', nomeSugerido: 'Ana D’Ávila' };

describe('SegredosDoNode', () => {
  const segredos = new SegredosDoNode('s'.repeat(32));
  const comOutroSegredo = new SegredosDoNode('x'.repeat(32));

  it('cada token é diferente e tem 32 bytes', () => {
    const token = segredos.novoToken();

    expect(Buffer.from(token, 'base64url')).toHaveLength(32);
    expect(segredos.novoToken()).not.toBe(token);
  });

  it('o código tem sempre 6 dígitos', () => {
    const codigos = Array.from({ length: 500 }, () => segredos.novoCodigo());

    expect(codigos.every((codigo) => /^\d{6}$/.test(codigo))).toBe(true);
    expect(new Set(codigos).size).toBeGreaterThan(400);
  });

  it('o hash do código depende do e-mail, do código e do segredo', () => {
    const hash = segredos.hashDoCodigo('ana@exemplo.com', '123456');

    expect(segredos.hashDoCodigo('ana@exemplo.com', '123456')).toBe(hash);
    expect(segredos.hashDoCodigo('bia@exemplo.com', '123456')).not.toBe(hash);
    expect(segredos.hashDoCodigo('ana@exemplo.com', '123457')).not.toBe(hash);
    expect(comOutroSegredo.hashDoCodigo('ana@exemplo.com', '123456')).not.toBe(hash);
  });

  it('o hash do IP depende do segredo, para ninguém descobrir o IP testando todos', () => {
    const hash = segredos.hashDoIp('203.0.113.7');

    expect(segredos.hashDoIp('203.0.113.7')).toBe(hash);
    expect(comOutroSegredo.hashDoIp('203.0.113.7')).not.toBe(hash);
  });

  describe('token de cadastro', () => {
    const token = segredos.assinarCadastro(CADASTRO, DAQUI_A_POUCO);

    it('abre com os mesmos dados antes do prazo', () => {
      expect(segredos.abrirCadastro(token, AGORA)).toEqual(CADASTRO);
    });

    it('não abre depois do prazo', () => {
      expect(segredos.abrirCadastro(token, DAQUI_A_POUCO)).toBeNull();
    });

    it('não abre com qualquer letra trocada', () => {
      for (let i = 0; i < token.length; i++) {
        const trocado = token.slice(0, i) + (token[i] === 'A' ? 'B' : 'A') + token.slice(i + 1);
        expect(segredos.abrirCadastro(trocado, AGORA)).toBeNull();
      }
    });

    it.each(['', '.', 'a.b', 'sem-ponto'])('não abre %j', (texto) => {
      expect(segredos.abrirCadastro(texto, AGORA)).toBeNull();
    });

    it('não abre se foi assinado com outro segredo', () => {
      expect(comOutroSegredo.abrirCadastro(token, AGORA)).toBeNull();
    });
  });

  it('o código do link tem 10 letras ou números que não se confundem, e não se repete', () => {
    const codigos = Array.from({ length: 1000 }, () => segredos.codigoDoLink());

    expect(codigos.every((codigo) => /^[a-hjkmnp-z2-9]{10}$/.test(codigo))).toBe(true);
    expect(new Set(codigos).size).toBe(1000);
  });
});
