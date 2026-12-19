import { emailDoAviso } from './email-do-aviso.js';

describe('emailDoAviso', () => {
  const conteudo = {
    titulo: 'Aviso',
    paragrafos: ['Local: <b>Arena</b> & "Cia"'],
    jogos: [{ texto: 'Vôlei de areia, às 8h, 1 vaga', rota: '/p/primeira22' }],
    botao: { texto: 'Ver a partida', rota: '/p/abcde23456' },
  };

  it('o que a pessoa escreveu aparece como texto, e nunca vira HTML', () => {
    const { html, texto } = emailDoAviso('bia@exemplo.com', conteudo, 'https://voleka.exemplo');
    expect(html).toContain('Local: &lt;b&gt;Arena&lt;/b&gt; &amp; &quot;Cia&quot;');
    expect(html).not.toContain('<b>Arena');
    expect(texto).toContain('Local: <b>Arena</b> & "Cia"');
  });

  it('os links funcionam no texto e no HTML', () => {
    const { html, texto } = emailDoAviso('bia@exemplo.com', conteudo, 'https://voleka.exemplo');
    for (const link of [
      'https://voleka.exemplo/p/abcde23456',
      'https://voleka.exemplo/p/primeira22',
    ]) {
      expect(html).toContain(`href="${link}"`);
      expect(texto).toContain(link);
    }
  });
});
