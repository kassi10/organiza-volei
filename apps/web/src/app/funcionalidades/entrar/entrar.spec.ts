import type { RespostaDeLogin } from '@voleka/contratos';
import { TestBed } from '@angular/core/testing';
import { AcaoPendenteService } from '../../nucleo/sessao/acao-pendente.service';
import { abrir } from '../../testes/abrir';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';

const ANA = 'ana@exemplo.com';
const DENTRO: RespostaDeLogin = { situacao: 'dentro', token: 'token', pessoa: pessoaDeTeste() };
const CADASTRO: RespostaDeLogin = {
  situacao: 'cadastro',
  tokenDeCadastro: 'token-de-cadastro',
  nomeSugerido: 'Ana Souza',
};
const CHROME =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';

describe('Entrar', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date('2026-12-19T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    document.head.querySelectorAll('script').forEach((script) => script.remove());
    delete (window as { google?: unknown }).google;
  });

  /** Como se a pessoa já tivesse pedido o código neste aparelho. */
  const pedirCodigo = (pedidoEm = Date.now()) =>
    localStorage.setItem('vk.login', JSON.stringify({ email: ANA, pedidoEm }));

  const provarEmail = (guardadoEm = Date.now()) =>
    localStorage.setItem(
      'vk.login',
      JSON.stringify({
        cadastro: { token: 'token-de-cadastro', nomeSugerido: 'Ana Souza', guardadoEm },
      }),
    );

  describe('tela de e-mail', () => {
    it('pede o código e vai para a tela de digitar', async () => {
      const tela = await abrir('/entrar');
      tela.campo('email').value = ' Ana@Exemplo.com ';

      await tela.enviar();
      const pedido = tela.chamada('/login/codigo');
      expect(pedido.request.body).toEqual({ email: ANA });
      expect(tela.botao('Receber código').disabled).toBe(true);
      pedido.flush(null);
      await tela.pronta();

      expect(tela.router.url).toBe('/entrar/codigo');
      expect(tela.elemento.textContent).toContain(ANA);
    });

    it('mostra o erro junto do campo e deixa tentar de novo', async () => {
      const tela = await abrir('/entrar');
      tela.campo('email').value = 'ana';
      await tela.enviar();

      await tela.recusar('/login/codigo', 'EMAIL_INVALIDO', 'Confira o e-mail.');

      expect(tela.elemento.querySelector('[role=alert]')?.textContent).toContain(
        'Confira o e-mail.',
      );
      expect(tela.campo('email').getAttribute('aria-invalid')).toBe('true');
      expect(tela.campo('email').value).toBe('ana');
      expect(tela.botao('Receber código').disabled).toBe(false);
    });

    it('voltar e pedir para o mesmo e-mail em seguida só reabre a tela do código', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar');
      tela.campo('email').value = ANA;

      await tela.enviar();

      tela.semChamada('/login/codigo');
      expect(tela.router.url).toBe('/entrar/codigo');
    });

    it('se o código já tinha sido enviado sem o site saber, abre a tela do código', async () => {
      const tela = await abrir('/entrar');
      tela.campo('email').value = ANA;
      await tela.enviar();
      tela.chamada('/login/codigo').error(new ProgressEvent('error'));
      await tela.pronta();
      expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');

      await tela.enviar();
      await tela.recusar(
        '/login/codigo',
        'AGUARDE_PARA_REENVIAR',
        'Espere um minuto para pedir outro código.',
        429,
      );

      expect(tela.router.url).toBe('/entrar/codigo');
      expect(tela.elemento.textContent).toContain(ANA);
    });

    it('quem fechou o app para ler o e-mail volta para o código que já recebeu', async () => {
      pedirCodigo(Date.now() - 9 * 60_000);
      const tela = await abrir('/entrar');
      expect(tela.campo('email').value).toBe(ANA);

      tela.link('Já tenho o código').click();
      await tela.pronta();

      tela.semChamada('/login/codigo');
      expect(tela.router.url).toBe('/entrar/codigo');
    });

    it('depois de 10 minutos, o código não vale mais, e a tela não o oferece', async () => {
      pedirCodigo(Date.now() - 10 * 60_000);

      expect((await abrir('/entrar')).link('Já tenho o código')).toBeUndefined();
    });

    it('quem já está logado e abre /entrar vai para /jogos', async () => {
      localStorage.setItem('vk.token', '"token"');

      expect((await abrir('/entrar')).router.url).toBe('/jogos');
    });
  });

  describe('tela do código', () => {
    it('recarregar a tela do código mantém o e-mail e o tempo que falta', async () => {
      pedirCodigo(Date.now() - 15_000);

      const tela = await abrir('/entrar/codigo');

      expect(tela.router.url).toBe('/entrar/codigo');
      expect(tela.elemento.textContent).toContain(ANA);
      expect(tela.botao('Enviar de novo em 45 s').disabled).toBe(true);
    });

    it.each([undefined, 31 * 60_000])(
      'sem pedido, ou com um velho (%s), volta para /entrar',
      async (idade) => {
        if (idade) {
          pedirCodigo(Date.now() - idade);
        }

        expect((await abrir('/entrar/codigo')).router.url).toBe('/entrar');
      },
    );

    it('o campo abre o teclado de números e aceita o código que o celular sugere', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');

      expect(tela.campo('codigo').inputMode).toBe('numeric');
      expect(tela.campo('codigo').autocomplete).toBe('one-time-code');
    });

    it('o código é enviado sozinho ao completar 6 números, uma vez só', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');

      await tela.digitar('codigo', '48291');
      tela.semChamada('/login/codigo/conferir');

      await tela.digitar('codigo', '482 913');
      await tela.enviar();

      const pedido = tela.chamada('/login/codigo/conferir');
      expect(pedido.request.body).toEqual({ email: ANA, codigo: '482913' });
      expect(tela.campo('codigo').value).toBe('482913');
    });

    it('Entrar com o código incompleto avisa, sem chamar a API', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');
      await tela.digitar('codigo', '48291');

      await tela.enviar();

      tela.semChamada('/login/codigo/conferir');
      expect(tela.elemento.textContent).toContain('Digite os 6 números do código.');
      expect(tela.campo('codigo').value).toBe('48291');
    });

    it('código errado mostra a mensagem, limpa o campo e mantém a pessoa na tela', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');
      await tela.digitar('codigo', '000000');

      await tela.recusar(
        '/login/codigo/conferir',
        'CODIGO_ERRADO',
        'Código errado. Confira e tente de novo.',
      );

      expect(tela.elemento.textContent).toContain('Código errado. Confira e tente de novo.');
      expect(tela.campo('codigo').value).toBe('');
      expect(tela.router.url).toBe('/entrar/codigo');

      await tela.digitar('codigo', '482913');
      tela.chamada('/login/codigo/conferir').flush(DENTRO);
    });

    it('sem conexão, o código digitado fica para tentar de novo', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');
      await tela.digitar('codigo', '482913');

      tela.chamada('/login/codigo/conferir').error(new ProgressEvent('error'));
      await tela.pronta();

      expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');
      expect(tela.campo('codigo').value).toBe('482913');
    });

    it('"Enviar de novo" só libera depois de 60 segundos', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');

      vi.advanceTimersByTime(59_000);
      await tela.pronta();
      expect(tela.botao('Enviar de novo em 1 s').disabled).toBe(true);

      vi.advanceTimersByTime(1_000);
      await tela.pronta();
      tela.botao('Enviar de novo').click();
      tela.chamada('/login/codigo').flush(null);
      await tela.pronta();

      expect(tela.elemento.textContent).toContain('Enviamos outro código.');
      expect(tela.botao('Enviar de novo em 60 s').disabled).toBe(true);
    });

    it('quem já tem conta continua o que ia fazer', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');
      TestBed.inject(AcaoPendenteService).guardar({ rota: '/minhas-partidas' });

      await tela.digitar('codigo', '482913');
      tela.chamada('/login/codigo/conferir').flush(DENTRO);
      await tela.pronta();

      expect(tela.router.url).toBe('/minhas-partidas');
      expect(localStorage.getItem('vk.login')).toBeNull();
    });

    it('quem não tem conta vai para o cadastro com o nome já preenchido', async () => {
      pedirCodigo();
      const tela = await abrir('/entrar/codigo');

      await tela.digitar('codigo', '482913');
      tela.chamada('/login/codigo/conferir').flush(CADASTRO);
      await tela.pronta();

      expect(tela.router.url).toBe('/cadastro');
      expect(tela.campo('nome').value).toBe('Ana Souza');
    });
  });

  describe('cadastro', () => {
    async function preencher(dados: Record<string, string> = {}) {
      const tela = await abrir('/cadastro');
      const valores = {
        nome: 'Ana Souza',
        telefone: '(49) 99999-9999',
        dia: '5',
        mes: '3',
        ano: '1995',
        altura: '1,78',
        ...dados,
      };
      for (const [id, valor] of Object.entries(valores)) {
        tela.campo(id).value = valor;
      }
      return tela;
    }

    it('cria a conta e continua o que a pessoa ia fazer', async () => {
      provarEmail();
      const tela = await preencher();
      TestBed.inject(AcaoPendenteService).guardar({ rota: '/jogos', acao: 'pedir' });
      tela.campo('aceite').checked = true;

      await tela.enviar();
      const pedido = tela.chamada('/cadastro');
      expect(pedido.request.body).toEqual({
        tokenDeCadastro: 'token-de-cadastro',
        nome: 'Ana Souza',
        telefone: '(49) 99999-9999',
        dataDeNascimento: '1995-03-05',
        altura: '1,78',
        versaoDosTermos: 'teste-2026-12',
      });
      pedido.flush(DENTRO);
      await tela.pronta();

      expect(tela.router.url).toBe('/jogos?acao=pedir');
      expect(localStorage.getItem('vk.login')).toBeNull();
    });

    it('o botão "Criar conta" trava enquanto envia', async () => {
      provarEmail();
      const tela = await preencher();
      tela.campo('aceite').checked = true;

      await tela.enviar();
      expect(tela.botao('Criar conta').disabled).toBe(true);
      await tela.enviar();

      tela.chamada('/cadastro').flush(DENTRO);
    });

    it('exige o aceite, que começa desmarcado', async () => {
      provarEmail();
      const tela = await preencher();
      expect(tela.campo('aceite').checked).toBe(false);

      await tela.enviar();

      tela.semChamada('/cadastro');
      expect(tela.elemento.querySelector('[role=alert]')?.textContent).toContain(
        'Para criar a conta, aceite os termos e a política.',
      );
    });

    it('MENOR_DE_18 mostra a mensagem, e a pessoa não entra', async () => {
      provarEmail();
      const tela = await preencher({ ano: '2010' });
      tela.campo('aceite').checked = true;
      await tela.enviar();

      await tela.recusar('/cadastro', 'MENOR_DE_18', 'O Voleka é só para maiores de 18 anos.');

      expect(tela.elemento.textContent).toContain('O Voleka é só para maiores de 18 anos.');
      expect(tela.campo('ano').getAttribute('aria-invalid')).toBe('true');
      expect(tela.campo('nome').getAttribute('aria-invalid')).toBeNull();
      expect(tela.campo('nome').value).toBe('Ana Souza');
      expect(tela.router.url).toBe('/cadastro');
      expect(localStorage.getItem('vk.token')).toBeNull();
    });

    it('sem conexão, avisa perto do botão e mantém o que foi digitado', async () => {
      provarEmail();
      const tela = await preencher();
      tela.campo('aceite').checked = true;
      await tela.enviar();

      tela.chamada('/cadastro').error(new ProgressEvent('error'));
      await tela.pronta();

      expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');
      expect(tela.campo('telefone').value).toBe('(49) 99999-9999');
      expect(document.activeElement?.id).not.toBe('aceite');
    });

    it('se demorou demais, a seta leva para entrar de novo', async () => {
      provarEmail();
      const tela = await preencher();
      tela.campo('aceite').checked = true;
      await tela.enviar();
      await tela.recusar(
        '/cadastro',
        'CADASTRO_VENCIDO',
        'Demorou demais. Entre de novo para terminar o cadastro.',
      );
      expect(tela.elemento.textContent).toContain('Demorou demais.');

      tela.elemento.querySelector<HTMLAnchorElement>('a[aria-label=Voltar]')!.click();
      await tela.pronta();

      expect(tela.router.url).toBe('/entrar');
    });

    it.each([undefined, 31 * 60_000])(
      'sem ter provado o e-mail, ou há muito tempo (%s), volta para /entrar',
      async (idade) => {
        if (idade) {
          provarEmail(Date.now() - idade);
        }

        expect((await abrir('/cadastro')).router.url).toBe('/entrar');
      },
    );
  });

  describe('Google', () => {
    const comGoogle = { clientId: 'voleka', userAgent: CHROME, standalone: false };

    /** Como se o script do Google tivesse carregado. Devolve o que o botão faz ao terminar. */
    async function abrirComGoogle() {
      let aoEntrar: (resposta: { credential: string }) => void = () => undefined;
      const renderButton = vi.fn();
      const tela = await abrir('/entrar', comGoogle);
      (window as { google?: unknown }).google = {
        accounts: {
          id: {
            initialize: (opcoes: { callback: typeof aoEntrar }) => (aoEntrar = opcoes.callback),
            renderButton,
          },
        },
      };
      scriptDoGoogle()!.dispatchEvent(new Event('load'));
      await tela.pronta();
      expect(renderButton).toHaveBeenCalledOnce();
      return { tela, entrar: () => aoEntrar({ credential: 'credencial' }) };
    }

    const scriptDoGoogle = () =>
      document.head.querySelector('script[src="https://accounts.google.com/gsi/client"]');

    it('entra com a conta Google', async () => {
      const { tela, entrar } = await abrirComGoogle();

      entrar();
      const pedido = tela.chamada('/login/google');
      expect(pedido.request.body).toEqual({ credencial: 'credencial' });
      pedido.flush(DENTRO);
      await tela.pronta();

      expect(tela.router.url).toBe('/jogos');
    });

    it('CONFIRME_POR_CODIGO leva para o e-mail, com a mensagem', async () => {
      const { tela, entrar } = await abrirComGoogle();

      entrar();
      await tela.recusar(
        '/login/google',
        'CONFIRME_POR_CODIGO',
        'Para proteger sua conta, confirme este e-mail com um código.',
      );

      expect(tela.elemento.textContent).toContain('confirme este e-mail com um código');
      expect(document.activeElement?.id).toBe('email');
    });

    it('se o script do Google não carrega, a tela continua funcionando com o e-mail', async () => {
      const tela = await abrir('/entrar', comGoogle);
      expect(tela.elemento.querySelector('vk-botao-google')).not.toBeNull();

      scriptDoGoogle()!.dispatchEvent(new Event('error'));
      await tela.pronta();

      expect(tela.elemento.querySelector('vk-botao-google')).toBeNull();
      expect(tela.campo('email')).not.toBeNull();
    });

    it('dentro de outro app, o botão não aparece, e a tela diz o que fazer', async () => {
      const userAgent = CHROME.replace('; K)', '; K; wv)');
      const tela = await abrir('/entrar', { ...comGoogle, userAgent });

      expect(scriptDoGoogle()).toBeNull();
      expect(tela.elemento.querySelector('vk-botao-google')).toBeNull();
      expect(tela.elemento.textContent).toContain('abra este link no navegador do celular');
    });

    it('sem o Client ID, a tela não fala do Google', async () => {
      const tela = await abrir('/entrar', { ...comGoogle, clientId: '' });

      expect(scriptDoGoogle()).toBeNull();
      expect(tela.elemento.textContent).not.toContain('Google');
    });
  });

  it.each([
    ['/termos', 'Termos de uso'],
    ['/privacidade', 'Política de privacidade'],
  ])('%s abre sem login e avisa que é versão de teste (D-89)', async (rota, titulo) => {
    const tela = await abrir(rota);

    expect(tela.elemento.querySelector('h1')?.textContent).toBe(titulo);
    expect(tela.elemento.textContent).toContain('Versão de teste');
  });
});
