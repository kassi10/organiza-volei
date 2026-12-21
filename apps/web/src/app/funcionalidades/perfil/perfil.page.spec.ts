import type { PessoaLogada } from '@voleka/contratos';
import { abrir, type TelaAberta } from '../../testes/abrir';
import { ENDERECO, NavegadorDeTeste, simularIphone } from '../../testes/navegador-de-teste';
import { pessoaDeTeste } from '../../testes/pessoa-de-teste';
import { textoDe } from '../../testes/texto-de';

describe('Perfil', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('vk.token', '"token"');
  });

  async function abrirPerfil(dados: Partial<PessoaLogada> = {}): Promise<TelaAberta> {
    const tela = await abrir('/perfil');
    tela.chamada('/eu').flush(pessoaDeTeste(dados));
    await tela.pronta();
    return tela;
  }

  const linhas = (tela: TelaAberta) =>
    Object.fromEntries(
      [...tela.elemento.querySelectorAll('dl > div')].map((linha) => [
        linha.querySelector('dt')?.textContent,
        linha.querySelector('dd')?.textContent?.trim(),
      ]),
    );

  async function editar(tela: TelaAberta): Promise<void> {
    tela.botao('Editar').click();
    await tela.pronta();
  }

  it('mostra nome, telefone, e-mail, nascimento e altura', async () => {
    const tela = await abrirPerfil();

    expect(tela.elemento.querySelector('h1')?.textContent).toBe('Ana Souza');
    expect(linhas(tela)).toEqual({
      WhatsApp: '(49) 99999-9999',
      'E-mail': 'ana@exemplo.com',
      'Data de nascimento': '10/05/1995',
      Altura: '1,78 m',
    });
  });

  it('sem altura, diz que não foi informada', async () => {
    expect(linhas(await abrirPerfil({ alturaCm: null }))).toMatchObject({
      Altura: 'Não informada',
    });
  });

  it('o selo root só aparece para o root (RN-119)', async () => {
    const selo = (tela: TelaAberta) => tela.elemento.querySelector('.root')?.textContent;

    expect(selo(await abrirPerfil({ root: true }))).toBe('root');
  });

  it('quem não é root não vê o selo', async () => {
    expect((await abrirPerfil()).elemento.querySelector('.root')).toBeNull();
  });

  it('o item Painel só aparece para o root (RN-119)', async () => {
    const tela = await abrirPerfil({ root: true });

    expect(tela.link('Painel').getAttribute('href')).toBe('/painel');
  });

  it('quem não é root não vê o item Painel', async () => {
    expect((await abrirPerfil()).link('Painel')).toBeUndefined();
  });

  it('sem conexão, avisa e deixa tentar de novo', async () => {
    const tela = await abrir('/perfil');
    tela.chamada('/eu').error(new ProgressEvent('error'));
    await tela.pronta();
    expect(tela.elemento.textContent).toContain('Sem conexão. Tente de novo.');

    tela.botao('Tentar de novo').click();
    tela.chamada('/eu').flush(pessoaDeTeste());
    await tela.pronta();

    expect(tela.elemento.querySelector('h1')?.textContent).toBe('Ana Souza');
  });

  describe('editar', () => {
    it('edita só nome, telefone e altura (RN-105)', async () => {
      const tela = await abrirPerfil();
      await editar(tela);

      const campos = [...tela.elemento.querySelectorAll('input')];
      expect(campos.map(({ id, value }) => [id, value])).toEqual([
        ['nome', 'Ana Souza'],
        ['telefone', '(49) 99999-9999'],
        ['altura', '1,78'],
      ]);

      tela.campo('nome').value = 'Ana Lima';
      tela.campo('altura').value = '';
      await tela.enviar();
      const pedido = tela.chamada('/eu');
      expect(pedido.request.method).toBe('PATCH');
      expect(pedido.request.body).toEqual({
        nome: 'Ana Lima',
        telefone: '(49) 99999-9999',
        altura: '',
      });
      expect(tela.botao('Salvar').disabled).toBe(true);
      expect(tela.botao('Cancelar').disabled).toBe(true);
      pedido.flush(pessoaDeTeste({ nome: 'Ana Lima', alturaCm: null }));
      await tela.pronta();

      expect(tela.elemento.querySelector('h1')?.textContent).toBe('Ana Lima');
      expect(linhas(tela)).toMatchObject({ Altura: 'Não informada' });
    });

    it('cancelar desfaz o que foi digitado', async () => {
      const tela = await abrirPerfil();
      await editar(tela);
      tela.campo('nome').value = 'Outro Nome';

      tela.botao('Cancelar').click();
      await tela.pronta();
      expect(tela.elemento.querySelector('h1')?.textContent).toBe('Ana Souza');

      await editar(tela);
      expect(tela.campo('nome').value).toBe('Ana Souza');
    });

    it('erro da API aparece no campo e mantém o que foi digitado', async () => {
      const tela = await abrirPerfil();
      await editar(tela);
      tela.campo('nome').value = 'Ana Lima';
      tela.campo('telefone').value = '3322-1234';
      await tela.enviar();

      await tela.recusar('/eu', 'TELEFONE_INVALIDO', 'Digite um celular com DDD.');

      expect(tela.campo('telefone').getAttribute('aria-invalid')).toBe('true');
      expect(tela.elemento.textContent).toContain('Digite um celular com DDD.');
      expect(tela.campo('telefone').value).toBe('3322-1234');
      expect(tela.campo('nome').value).toBe('Ana Lima');
      expect(document.activeElement?.id).toBe('telefone');

      tela.botao('Cancelar').click();
      await tela.pronta();
      await editar(tela);
      expect(tela.elemento.textContent).not.toContain('Digite um celular com DDD.');
    });
  });

  describe('notificações (documento 12, seção 8)', () => {
    afterEach(() => vi.unstubAllGlobals());

    const secao = (tela: TelaAberta) => textoDe(tela.elemento.querySelector('vk-notificacoes')!);
    const responder = async (tela: TelaAberta, chave: string | null = 'chave') => {
      tela.chamada('/avisos/chave').flush({ chave });
      await tela.pronta();
    };

    it('ativa, e mostra que está ativada', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      const tela = await abrirPerfil();
      await responder(tela);
      expect(secao(tela)).toContain('Desligadas neste aparelho');

      tela.botao('Ativar').click();
      // O iPhone só aceita o pedido feito dentro do toque.
      expect(navegador.perguntas).toBe(1);
      await tela.pronta();
      await responder(tela);
      const chamada = tela.chamada('/avisos/inscricao');
      expect(chamada.request.body).toEqual({
        endereco: ENDERECO,
        p256dh: 'p256dh-chave',
        auth: 'auth',
      });
      chamada.flush(null);
      await tela.pronta();

      expect(secao(tela)).toContain('Ativadas neste aparelho');
      expect(tela.botao('Ativar')).toBeUndefined();
    });

    it('se não der para ativar, avisa e deixa tentar de novo', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      navegador.falha = new DOMException('sem rede', 'AbortError');
      const tela = await abrirPerfil();
      await responder(tela);
      tela.botao('Ativar').click();
      await tela.pronta();
      await responder(tela);

      expect(secao(tela)).toContain('Não deu para ativar');
      expect(tela.botao('Ativar').disabled).toBe(false);
    });

    it('com a permissão negada, explica como liberar', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      navegador.permissao = 'denied';
      const tela = await abrirPerfil();

      expect(secao(tela)).toContain('Bloqueadas neste aparelho');
      expect(secao(tela)).toContain('configurações');
      expect(tela.botao('Ativar')).toBeUndefined();
    });

    it('no iPhone, mostra como pôr o app na tela inicial', async () => {
      simularIphone();
      const tela = await abrirPerfil();
      await responder(tela);

      expect(secao(tela)).toContain('Adicionar à Tela de Início');
      expect(tela.botao('Ativar')).toBeUndefined();
    });

    it.each([
      ['num iPhone antigo', () => simularIphone('16_3')],
      ['num navegador sem notificação', () => undefined],
    ])('%s, diz que os avisos vêm por e-mail, sem chamar a API', async (_nome, simular) => {
      simular();
      const tela = await abrirPerfil();

      expect(secao(tela)).toContain('por e-mail');
      tela.semChamada('/avisos/chave');
    });

    it('com o servidor sem chave, também', async () => {
      new NavegadorDeTeste().instalar();
      const tela = await abrirPerfil();
      await responder(tela, null);

      expect(secao(tela)).toContain('por e-mail');
      expect(tela.botao('Ativar')).toBeUndefined();
    });

    it('quando a chave do servidor muda, inscreve o aparelho de novo', async () => {
      const navegador = new NavegadorDeTeste().instalar();
      navegador.permissao = 'granted';
      navegador.chave = 'antiga';
      const tela = await abrirPerfil();
      await responder(tela, 'nova');

      expect(tela.chamada('/avisos/inscricao').request.body).toMatchObject({
        p256dh: 'p256dh-nova',
      });
      expect(navegador.chave).toBe('nova');
    });
  });

  it('sair volta para Jogos, e Perfil pede login de novo', async () => {
    const tela = await abrirPerfil();

    tela.botao('Sair').click();
    tela.chamada('/sair').flush(null);
    await tela.pronta();
    expect(tela.router.url).toBe('/jogos');

    await tela.router.navigateByUrl('/perfil');
    expect(tela.router.url).toBe('/entrar');
  });
});
